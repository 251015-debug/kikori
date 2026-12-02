    import Image from "next/image";

    const IMAGES = {
      notched: "/images/Tree.png",
      fallen: "/images/fallenTree.png",
    };

    const SIZES = {
      small: "w-24 h-auto",
      large: "w-full max-w-md h-auto",
    };

    export default function TreeImage({ variant = "notched", size = "large" }) {
      return (
        <Image
          src={IMAGES[variant]}
          alt={variant === "fallen" ? "倒れた木" : "切り込みの入った木"}
          width={size === "small" ? 96 : 384}
          height={size === "small" ? 96 : 384}
          className={SIZES[size]}
        />
      );
    }
