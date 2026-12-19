import { useEffect, useState } from "react";
import { canShareJoinLink, joinUrl } from "@/sync/joinLink";
import { Sheet } from "@/ui/Sheet";

type Props = {
  /** Whether the host is broadcasting now — a code scanned while it is off waits forever. */
  letOthersJoin: boolean;
  onClose: () => void;
};

/** Dark modules as one SVG path, so the code scales without blurring and needs no HTML injection. */
function modulesPath(rows: boolean[][]): string {
  return rows
    .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
}

/**
 * A QR code of the join link, for phones nearby. The link is only the app's address:
 * nothing about the game or the song, so it is safe to leave on screen.
 * See docs/product/watching.md#join-link-and-qr.
 */
export function JoinQrSheet({ letOthersJoin, onClose }: Props) {
  const origin = window.location.origin;
  const shareable = canShareJoinLink(origin);
  const [rows, setRows] = useState<boolean[][] | null>(null);

  useEffect(() => {
    if (!shareable) return;
    let cancelled = false;
    // Loaded on demand: a host who never opens this never downloads the encoder.
    void import("qrcode-generator").then(({ default: qrcode }) => {
      if (cancelled) return;
      const code = qrcode(0, "M");
      code.addData(joinUrl(origin));
      code.make();
      const size = code.getModuleCount();
      setRows(
        Array.from({ length: size }, (_, y) =>
          Array.from({ length: size }, (_, x) => code.isDark(y, x)),
        ),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [shareable, origin]);

  const quietZone = 4;
  const size = rows ? rows.length + quietZone * 2 : 0;

  return (
    <Sheet label="Join this game" onClose={onClose}>
      <div className="join-qr">
        {!shareable ? (
          <p className="screen__body">
            Joining needs a secure connection. Open the app at its https address to get a
            code other phones can use.
          </p>
        ) : (
          <>
            {rows && (
              <svg
                className="join-qr__code"
                viewBox={`${-quietZone} ${-quietZone} ${size} ${size}`}
                role="img"
                aria-label="QR code that opens Join a game"
                shapeRendering="crispEdges"
              >
                <rect
                  x={-quietZone}
                  y={-quietZone}
                  width={size}
                  height={size}
                  fill="#fff"
                />
                <path d={modulesPath(rows)} fill="#000" />
              </svg>
            )}
            <p className="screen__body">
              Scan with a phone camera, then tap Join. No Spotify account needed.
            </p>
            {!letOthersJoin && (
              <p className="screen__body">
                "Let others join" is off — phones that join will see nothing until it is
                on.
              </p>
            )}
          </>
        )}
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </Sheet>
  );
}
