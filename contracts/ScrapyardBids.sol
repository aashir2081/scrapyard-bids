// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Scrapyard Bids - a container auction game by Team Rustline
// Aashir Ahmed Khan (231725), Adil Mansoor (231707), Muhammad Fasih Awan (231759)

import "@openzeppelin/contracts@5.0.2/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts@5.0.2/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts@5.0.2/utils/Strings.sol";
import "@openzeppelin/contracts@5.0.2/utils/Base64.sol";

/// @title SCRAP, the in-game currency (ERC-20)
/// @notice Only the game contract can mint (faucets) and burn (sinks).
contract ScrapToken is ERC20 {
    address public immutable game;

    constructor() ERC20("Scrap", "SCRAP") {
        game = msg.sender;
    }

    modifier onlyGame() {
        require(msg.sender == game, "Only game");
        _;
    }

    function mint(address to, uint256 amount) external onlyGame {
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyGame {
        _burn(from, amount);
    }
}

/// @title Items found inside containers (ERC-721)
/// @notice Name, kind, rarity and picture are all stored on-chain.
contract RustlineItems is ERC721 {
    using Strings for uint256;

    struct Item {
        uint8 kind;    // 0 Part, 1 Gadget, 2 Antique
        uint8 rarity;  // 0 Common, 1 Rare, 2 Legendary
        uint240 lotId; // container it came from (packed, so every drop costs the same gas)
    }

    address public immutable game;
    uint256 public nextItemId = 1;
    mapping(uint256 => Item) public items;

    constructor() ERC721("Rustline Items", "RUST") {
        game = msg.sender;
    }

    modifier onlyGame() {
        require(msg.sender == game, "Only game");
        _;
    }

    function mint(address to, uint8 kind, uint8 rarity, uint256 lotId)
        external onlyGame returns (uint256 id)
    {
        id = nextItemId++;
        items[id] = Item(kind, rarity, uint240(lotId));
        _mint(to, id);
    }

    function burn(uint256 id) external onlyGame {
        _burn(id);
    }

    /// @dev The game may move an item only when its owner calls sell or list.
    function gameTransfer(address from, address to, uint256 id) external onlyGame {
        _transfer(from, to, id);
    }

    function itemName(uint256 id) public view returns (string memory) {
        Item memory it = items[id];
        string[9] memory names = [
            "Bent Gearbox", "Turbo Rotor", "Prototype Engine",
            "Cracked Radio", "Arcade Board", "Lost Satellite Core",
            "Tin Lantern", "Brass Sextant", "Clockwork Crown"
        ];
        return names[uint256(it.kind) * 3 + it.rarity];
    }

    function kindName(uint256 id) public view returns (string memory) {
        return ["Part", "Gadget", "Antique"][items[id].kind];
    }

    function rarityName(uint256 id) public view returns (string memory) {
        return ["Common", "Rare", "Legendary"][items[id].rarity];
    }

    function picture(uint256 id) public view returns (string memory) {
        string memory colour = ["#8b8f94", "#3f8fd2", "#e0a526"][items[id].rarity];
        bytes memory svg = abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
            '<rect width="512" height="512" fill="#1d2326"/>',
            '<rect x="32" y="32" width="448" height="448" fill="none" stroke="', colour,
            '" stroke-width="12"/><g fill="', colour,
            '" font-family="sans-serif" text-anchor="middle">',
            '<text x="256" y="240" font-size="44" font-weight="bold">', itemName(id),
            '</text><text x="256" y="300" font-size="30">',
            string.concat(rarityName(id), " ", kindName(id)), "</text></g></svg>"
        );
        return string.concat("data:image/svg+xml;base64,", Base64.encode(svg));
    }

    function tokenURI(uint256 id) public view override returns (string memory) {
        _requireOwned(id);
        bytes memory json = abi.encodePacked(
            '{"name":"', itemName(id), " #", id.toString(),
            '","description":"Salvaged from a sealed container in Scrapyard Bids.",',
            '"image":"', picture(id),
            '","attributes":[{"trait_type":"Kind","value":"', kindName(id),
            '"},{"trait_type":"Rarity","value":"', rarityName(id),
            '"},{"trait_type":"Container","value":"', uint256(items[id].lotId).toString(), '"}]}'
        );
        return string.concat("data:application/json;base64,", Base64.encode(json));
    }
}

/// @title Scrapyard Bids, the game (auctions, opening, shop and marketplace)
/// @notice Deploying this one contract also creates the SCRAP token and the NFT collection.
contract ScrapyardBids {
    uint256 public constant DAILY_JOB = 100 ether;     // faucet: 100 SCRAP per day
    uint256 public constant MIN_BID = 20 ether;        // first bid on a container
    uint256 public constant OPENING_FEE = 5 ether;     // sink: burned when opening
    uint256 public constant MARKET_FEE_PERCENT = 5;    // sink: burned on player trades
    uint256 public constant AUCTION_TIME = 5 minutes;

    struct Lot {
        uint8 containerType; // 0 Rusty Crate, 1 Cargo Box, 2 Sealed Vault
        uint8 label;         // clue: which label is painted on the side
        uint16 weight;       // clue: weight in kg, heavier means more items
        uint64 endsAt;
        bool opened;
        address topBidder;
        uint256 topBid;
    }

    struct Listing {
        address seller;
        uint256 price;
    }

    ScrapToken public immutable scrap;
    RustlineItems public immutable items;

    uint256 public lotCount; // lots are numbered from 1
    mapping(uint256 => Lot) public lots;
    mapping(address => uint256) public lastJobAt;
    mapping(uint256 => Listing) public listings;

    event JobDone(address indexed player, uint256 reward);
    event LotStarted(uint256 indexed lotId, uint8 containerType, uint16 weight, uint256 endsAt);
    event BidPlaced(uint256 indexed lotId, address indexed bidder, uint256 amount);
    event LotOpened(uint256 indexed lotId, address indexed winner, uint256 itemCount);
    event SoldToShop(address indexed player, uint256 indexed itemId, uint256 reward);
    event ItemListed(uint256 indexed itemId, address indexed seller, uint256 price);
    event ListingCancelled(uint256 indexed itemId);
    event ItemBought(uint256 indexed itemId, address indexed buyer, uint256 price, uint256 fee);

    constructor() {
        scrap = new ScrapToken();
        items = new RustlineItems();
    }

    // ---------------------------------------------------------------- faucets

    function doDailyJob() external {
        uint256 last = lastJobAt[msg.sender];
        require(last == 0 || block.timestamp >= last + 1 days, "Job already done today");
        lastJobAt[msg.sender] = block.timestamp;
        scrap.mint(msg.sender, DAILY_JOB);
        emit JobDone(msg.sender, DAILY_JOB);
    }

    function shopPrice(uint8 rarity) public pure returns (uint256) {
        if (rarity == 0) return 8 ether;
        if (rarity == 1) return 25 ether;
        return 100 ether;
    }

    function sellToShop(uint256 itemId) external {
        require(items.ownerOf(itemId) == msg.sender, "Not your item");
        (, uint8 rarity, ) = items.items(itemId);
        uint256 reward = shopPrice(rarity);
        items.burn(itemId);
        scrap.mint(msg.sender, reward);
        emit SoldToShop(msg.sender, itemId, reward);
    }

    // --------------------------------------------------------------- auctions

    /// @notice Drop odds in percent for one item: common, rare, legendary.
    function dropOdds(uint8 containerType)
        public pure returns (uint256 common, uint256 rare, uint256 legendary)
    {
        require(containerType < 3, "Unknown container");
        if (containerType == 0) return (80, 18, 2);
        if (containerType == 1) return (65, 29, 6);
        return (45, 40, 15);
    }

    /// @notice 20-46 kg holds 1 item, 47-73 kg holds 2, 74-100 kg holds 3.
    function itemsInside(uint16 weight) public pure returns (uint256) {
        return 1 + (weight - 20) / 27;
    }

    /// @notice Anyone can bring in the next container once the last auction is over.
    function startAuction() external returns (uint256 lotId) {
        require(block.timestamp >= lots[lotCount].endsAt, "Auction still running");
        lotId = ++lotCount;
        uint256 r = _random(lotId);
        uint256 t = r % 100;
        Lot storage lot = lots[lotId];
        lot.containerType = t < 50 ? 0 : t < 85 ? 1 : 2;
        lot.label = uint8((r >> 32) % 8);
        lot.weight = uint16(20 + (r >> 64) % 81);
        lot.endsAt = uint64(block.timestamp + AUCTION_TIME);
        emit LotStarted(lotId, lot.containerType, lot.weight, lot.endsAt);
    }

    /// @notice Lowest bid the contract will accept right now (5% over the top bid).
    function minimumBid(uint256 lotId) public view returns (uint256) {
        uint256 top = lots[lotId].topBid;
        return top == 0 ? MIN_BID : top + top / 20;
    }

    /// @notice The bid is burned at once. If someone outbids you it is minted back.
    function placeBid(uint256 lotId, uint256 amount) external {
        Lot storage lot = lots[lotId];
        require(block.timestamp < lot.endsAt, "Auction is over");
        require(msg.sender != lot.topBidder, "You already lead");
        require(amount >= minimumBid(lotId), "Bid too low");
        address previousBidder = lot.topBidder;
        uint256 previousBid = lot.topBid;
        lot.topBidder = msg.sender;
        lot.topBid = amount;
        scrap.burn(msg.sender, amount);
        if (previousBidder != address(0)) scrap.mint(previousBidder, previousBid);
        emit BidPlaced(lotId, msg.sender, amount);
    }

    /// @notice The winner opens the container and receives its items as NFTs.
    function openContainer(uint256 lotId) external {
        Lot storage lot = lots[lotId];
        require(msg.sender == lot.topBidder, "Not the winner");
        require(block.timestamp >= lot.endsAt, "Auction still running");
        require(!lot.opened, "Already opened");
        lot.opened = true;
        scrap.burn(msg.sender, OPENING_FEE);

        (uint256 common, uint256 rare, ) = dropOdds(lot.containerType);
        uint256 count = itemsInside(lot.weight);
        uint256 seed = _random(lotId);
        for (uint256 i = 0; i < count; i++) {
            uint256 r = uint256(keccak256(abi.encode(seed, i)));
            uint256 roll = r % 100;
            uint8 rarity = roll < common ? 0 : roll < common + rare ? 1 : 2;
            items.mint(msg.sender, uint8((r >> 32) % 3), rarity, lotId);
        }
        emit LotOpened(lotId, msg.sender, count);
    }

    /// @dev Good enough for a testnet class project. Block values can be
    ///      influenced, so a real release should use an oracle such as Chainlink VRF.
    function _random(uint256 salt) private view returns (uint256) {
        return uint256(keccak256(abi.encode(
            block.prevrandao, blockhash(block.number - 1), msg.sender, salt
        )));
    }

    // ------------------------------------------------------------ marketplace

    function listItem(uint256 itemId, uint256 price) external {
        require(items.ownerOf(itemId) == msg.sender, "Not your item");
        require(price > 0, "Price is zero");
        listings[itemId] = Listing(msg.sender, price);
        items.gameTransfer(msg.sender, address(this), itemId); // held until sold
        emit ItemListed(itemId, msg.sender, price);
    }

    function cancelListing(uint256 itemId) external {
        require(listings[itemId].seller == msg.sender, "Not your listing");
        delete listings[itemId];
        items.gameTransfer(address(this), msg.sender, itemId);
        emit ListingCancelled(itemId);
    }

    /// @param maxPrice Highest price the buyer agreed to, in case the item is relisted.
    function buyItem(uint256 itemId, uint256 maxPrice) external {
        Listing memory l = listings[itemId];
        require(l.seller != address(0), "Not for sale");
        require(l.price <= maxPrice, "Price went up");
        delete listings[itemId];
        uint256 fee = (l.price * MARKET_FEE_PERCENT) / 100;
        scrap.burn(msg.sender, l.price);          // buyer pays the full price
        scrap.mint(l.seller, l.price - fee);      // seller gets 95%, 5% stays burned
        items.gameTransfer(address(this), msg.sender, itemId);
        emit ItemBought(itemId, msg.sender, l.price, fee);
    }
}
