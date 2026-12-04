import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 60;

const COLLECTION = "the-first-ai-soul";

function formatPrice(current) {
  if (!current?.value || current.decimals == null) return null;

  const decimals = Number(current.decimals);
  const raw = BigInt(current.value).toString().padStart(decimals + 1, "0");

  if (decimals === 0) {
    return `${raw} ${current.currency || ""}`.trim();
  }

  const whole = raw.slice(0, -decimals);
  const fraction = raw.slice(-decimals).replace(/0+$/, "");

  return `${whole}${fraction ? "." + fraction : ""} ${current.currency || ""}`.trim();
}

export async function GET() {
  const apiKey = process.env.OPENSEA_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OpenSea API key is not configured" },
      { status: 500 }
    );
  }

  const headers = {
    accept: "application/json",
    "x-api-key": apiKey,
  };

  try {
    const [nftResponse, listingResponse] = await Promise.all([
      fetch(
        `https://api.opensea.io/api/v2/collection/${COLLECTION}/nfts?is_listed=true&limit=200`,
        { headers, next: { revalidate: 60 } }
      ),
      fetch(
        `https://api.opensea.io/api/v2/listings/collection/${COLLECTION}/all?limit=200`,
        { headers, next: { revalidate: 60 } }
      ),
    ]);

    if (!nftResponse.ok || !listingResponse.ok) {
      return NextResponse.json(
        { error: "Could not retrieve OpenSea marketplace data" },
        { status: 502 }
      );
    }

    const [nftData, listingData] = await Promise.all([
      nftResponse.json(),
      listingResponse.json(),
    ]);

    const nftMap = new Map(
      (nftData.nfts || []).map((nft) => [
        String(nft.identifier),
        nft,
      ])
    );

    const items = (listingData.listings || [])
      .map((listing) => {
        const asset = listing.asset;
        if (!asset?.identifier) return null;

        const nft = nftMap.get(String(asset.identifier));
        if (!nft) return null;

        const current = listing.price?.current;

        return {
          id: String(nft.identifier),
          name: nft.name || `NFT #${nft.identifier}`,
          imageCandidates: [nft.display_image_url, nft.image_url, nft.original_image_url].filter(Boolean),
          image: nft.display_image_url || nft.image_url || nft.original_image_url,
          description: nft.description || "",
          price: formatPrice(current),
          currency: current?.currency || null,
          tokenId: String(nft.identifier),
          contract: asset.contract || null,
          chain: listing.chain || null,
          url: nft.opensea_url || null,
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      collection: COLLECTION,
      count: items.length,
      items,
      diagnostics: {
        listedNftCount: (nftData.nfts || []).length,
        listingCount: (listingData.listings || []).length,
        nftIdentifiers: (nftData.nfts || []).slice(0, 10).map(n => String(n.identifier)),
        listingAssets: (listingData.listings || []).slice(0, 10).map(l => ({
          identifier: l.asset?.identifier ?? null,
          contract: l.asset?.contract ?? null,
          chain: l.chain ?? null,
          status: l.status ?? null
        }))
      },
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "OpenSea connection failed" },
      { status: 502 }
    );
  }
}
