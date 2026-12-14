import styles from "./Wordmark.module.css";

type Props = {
  /** "stack" reprend l'enseigne de la façade, sur quatre lignes ; "line" la tient sur une ligne. */
  variant?: "stack" | "line";
  className?: string;
  as?: "p" | "h1" | "span";
};

/** L'enseigne peinte sur le mur : « le grain des mots » en minuscules noires. */
export default function Wordmark({ variant = "stack", className, as: Tag = "span" }: Props) {
  return (
    <Tag className={[styles.mark, styles[variant], className].filter(Boolean).join(" ")}>
      {variant === "stack" ? (
        <>
          <span>le</span> <span>grain</span> <span>des</span> <span>mots</span>
        </>
      ) : (
        "le grain des mots"
      )}
    </Tag>
  );
}
