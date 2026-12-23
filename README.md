# Scrapyard Bids

A container auction game on the Ethereum Sepolia testnet, by Team Rustline.
Players read the clue on a sealed container, bid SCRAP for it, open it to get NFT items, then keep, sell or trade them.

- Aashir Ahmed Khan (231725)
- Adil Mansoor (231707)
- Muhammad Fasih Awan (231759)

## Put it online

1. Create a public GitHub repository and upload everything in this folder.
2. In the repository, open Settings > Pages, choose the `main` branch and `/ (root)`, and save. The page shows your live URL after a minute or two.
3. Open the live URL in the browser that has the captain's MetaMask. Connect, then press **Deploy the game to Sepolia**.
4. Press **Do daily job**, **Bring in the next container** and **Place bid**. After 5 minutes, press **Open it**. This mints the first NFT.
5. Paste a teammate's address under the item and press **Send**.
6. Press **Download config.js**. Put your repository link in `GITHUB_REPO`, then replace `config.js` in the repository. Everyone who opens the live URL now sees the same game.

The page must be opened from a web address. MetaMask does not work on a file opened by double-click.

## Contracts

| Contract | Type | Purpose |
| --- | --- | --- |
| `ScrapyardBids` | Game | Auctions, opening, shop, marketplace |
| `ScrapToken` | ERC-20 | Scrap (SCRAP), the in-game currency |
| `RustlineItems` | ERC-721 | Items: Part, Gadget, Antique in Common, Rare, Legendary |

Deploying `ScrapyardBids` creates the other two in the same transaction.

To verify the source on Etherscan, choose "Solidity (Standard-Json-Input)", compiler 0.8.26, and upload `contracts/etherscan-verify-input.json`. The contract name is `ScrapyardBids.sol:ScrapyardBids`.

To deploy from Remix instead, use compiler 0.8.26 with the optimizer on (200 runs) and EVM version `paris`, and deploy `ScrapyardBids`. Then put its address in `config.js`.

## Run the tests

```
npm install
npm test
```

## Known limits

- Randomness comes from block values, which can be influenced. A real release should use an oracle such as Chainlink VRF.
- Only the game contract can mint or burn SCRAP and items. No person holds an admin key, so odds and fees cannot be changed after deployment. Player voting on fees and odds is planned but not built.
