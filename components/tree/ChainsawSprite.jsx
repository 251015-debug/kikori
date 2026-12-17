
export default function LumberjackSprite({ count = 0, className = "", label = "チェーンソー" }) {
   const lumberjackCount = Math.max(0, Math.floor(count));

   const lumberjackSlots = Array.from(
    {length: lumberjackCount},
    (_,index) => index
   );
   
   
    return (
  <div
    className={`flex items-end justify-center gap-2 ${className}`}
    role="group"
    aria-label={label}
  >
    {lumberjackSlots.map((slot) => (
      <span
        key={slot}
        aria-hidden="true"
        className="inline-block h-32 w-32 bg-no-repeat [image-rendering:pixelated] lumberjack-chop"
        style={{
          backgroundImage: "url('/images/characters/chainsaw.png')",
          backgroundSize: "512px 128px",
        }}
      />
    ))}
  </div>
);
}
