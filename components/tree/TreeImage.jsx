   // src/components/tree/TreeImage.jsx
    import Image from "next/image";

    // 画像を直接インポート（public/images/ から）
    import treeNotched from "@/../public/images/Tree.png";
    import treeFallen from "@/../public/images/fallenTree.png";

    const IMAGES = {
      notched: treeNotched,
      fallen: treeFallen,
    };

    const SIZES = {
      small: "w-24",
      large: "w-full max-w-md",
    };

    export default function TreeImage({ variant = "notched", size = "large" }) {
      return (
        <Image
          src={IMAGES[variant]}
          alt={variant === "fallen" ? "倒れた木" : "切り込みの入った木"}
          className={SIZES[size]}
        />
      );
    }