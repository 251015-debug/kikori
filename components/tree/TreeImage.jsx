    import Image from "next/image";

    const IMAGES = {
      notched: "/images/tree/tree-notched1.png",
      complete: "/images/tree/tree-v2.png",
      fallen: "/images/tree/tree-fallen.png",
    };

    const SIZES = {
      small: "w-24 h-auto [image-rendering:pixelated]",
      large: "h-[68vh] w-auto [image-rendering:pixelated]",
      detail: "h-auto w-auto max-h-[30vh] max-w-full object-contain [image-rendering:pixelated]",
    };

    export default function TreeImage({ variant = "notched", size = "large" }) {
      return (
        <Image
          src={IMAGES[variant]}
          alt={variant === "fallen" ? "倒れた木" : variant === "complete" ? "完成した木" : "切り込みの入った木"}
          width={size === "small" ? 96 : 384}
          height={size === "small" ? 96 : 384}
          className={SIZES[size]}
        />
      );
    }
