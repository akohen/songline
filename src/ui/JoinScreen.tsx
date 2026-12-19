type Props = {
  onJoin: () => void;
};

/**
 * Where a scanned join link lands. Not the watch screen itself: the microphone must be
 * opened from a tap on iOS, so arriving cannot start listening — this button is that
 * tap. See docs/product/watching.md#join-link-and-qr.
 */
export function JoinScreen({ onJoin }: Props) {
  return (
    <main className="screen screen--centred">
      <div className="spacer" />
      <h1 className="screen__title">Join a game</h1>
      <p className="screen__body">
        The host's game will appear on this phone. No Spotify account needed.
      </p>
      <div className="spacer" />
      <div className="footer">
        <button type="button" className="btn btn--primary" onClick={onJoin}>
          Join
        </button>
      </div>
    </main>
  );
}
