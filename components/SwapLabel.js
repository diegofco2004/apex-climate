/** Button text that changes without resizing the button: every label shares one grid cell. */
export default function SwapLabel({ labels, active }) {
  return (
    <span className="grid">
      {labels.map((label) => (
        <span
          key={label}
          className={`col-start-1 row-start-1 ${label === active ? "swap-in" : "invisible opacity-0"}`}
        >
          {label}
        </span>
      ))}
    </span>
  );
}
