/**
 * Typographie française du texte affiché. Le navigateur ne coupe plus la ligne entre un mot et son « ? » ou son « : »,
 * ni entre un guillemet et le mot qu'il ouvre ; l'apostrophe est celle des livres imprimés.
 *
 * Convention de l'Imprimerie nationale :
 * - espace fine insécable (U+202F) devant ; ! ? ;
 * - espace insécable (U+00A0) devant : et à l'intérieur des guillemets « » ;
 * - apostrophe typographique ’ (U+2019) entre deux lettres, et après une lettre en fin de texte (« l'*Iliade* » :
 *   l'italique commence un autre morceau de texte).
 *
 * Appliquée aux billets à la lecture (src/lib/posts.ts) : ce que les libraires tapent dans l'espace des libraires est
 * corrigé tout seul. Les textes écrits dans le code portent leurs espaces eux-mêmes : &nbsp; devant « : » et dans les
 * guillemets, &#8239; devant « ; ! ? » en JSX, et les mêmes caractères écrits \u00a0 et \u202f dans les chaînes.
 * N'ajoute jamais d'espace devant « ; : ! ? » là où il n'y en avait pas : « 19:30 » ou une adresse restent intacts.
 */
export function typo(s: string): string {
  return s
    .replace(/[ \u00a0\u202f]+([;!?])/g, "\u202f$1")
    .replace(/[ \u00a0\u202f]+:/g, "\u00a0:")
    .replace(/«[ \u00a0\u202f\n]*/g, "«\u00a0")
    .replace(/[ \u00a0\u202f\n]*»/g, "\u00a0»")
    .replace(/(\p{L})'(?=\p{L}|$)/gu, "$1’");
}
