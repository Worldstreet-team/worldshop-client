// our generated product shots sit on white: show them whole and let the white fall away. photos fill the frame
export const artClass = (src: string) => (src.startsWith("/categories/") ? "object-contain mix-blend-multiply" : "object-cover");
