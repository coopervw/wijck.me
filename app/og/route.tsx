import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE, OG_TITLE_MAX } from "app/lib/metadata";

const DEFAULT_TITLE = "Cooper van Wijck | AI Engineering Lead and Legal Technologist";

export function GET(request: Request) {
  const url = new URL(request.url);
  // Cap the length so the endpoint can't be used to render arbitrary essays.
  const title = (url.searchParams.get("title") || DEFAULT_TITLE).slice(0, OG_TITLE_MAX);

  return new ImageResponse(
    <div tw="flex flex-col w-full h-full items-center justify-center bg-white">
      <div tw="flex flex-col md:flex-row w-full py-12 px-4 md:items-center justify-between p-8">
        <h2 tw="flex flex-col text-4xl font-bold tracking-tight text-left">
          {title}
        </h2>
      </div>
    </div>,
    OG_IMAGE_SIZE,
  );
}
