// src/components/tree/TreeImage.jsx
const IMAGES = {
  notched: "/images/Tree.png",
  fallen: "/images/fallenTree.png",
};

const SIZES = {
  small: "w-24",
  large: "w-full max-w-md",
};

export default function TreeImage({ variant = "notched", size = "large" }) {
  return (
    <img
      src={IMAGES[variant]}
      alt={variant === "fallen" ? "倒れた木" : "切り込みの入った木"}
      className={SIZES[size]}
    />
  );
}