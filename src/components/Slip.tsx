import type { CSSProperties, ReactNode } from "react";
import styles from "./Slip.module.css";

type Props = { children: ReactNode; className?: string; style?: CSSProperties };

/** Le petit papier de bristol que les lectrices glissent dans les livres. */
export default function Slip({ children, className, style }: Props) {
  return (
    <div className={[styles.slip, className].filter(Boolean).join(" ")} style={style}>
      {children}
    </div>
  );
}
