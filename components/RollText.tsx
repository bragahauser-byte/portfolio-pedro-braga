/**
 * Texto com o hover da referência (guidopardini.com, "Contatti / Chi sono /
 * IT / EN"): cada letra sobe e sai pelo topo enquanto uma cópia entra por
 * baixo, uma letra depois da outra (30ms). Entrada 0,45s (power3.out),
 * saída 0,38s (power2.out). Só CSS: o elemento pai com a classe
 * `roll-host` dispara o efeito no hover/foco (app/globals.css).
 */
export function RollText({ children }: { children: string }) {
  const chars = Array.from(children);
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="roll-mask">
        {chars.map((char, i) => {
          const c = char === " " ? " " : char;
          return (
            <span key={i} className="roll-ch" style={{ ["--i" as string]: i }}>
              <span className="roll-a">{c}</span>
              <span className="roll-b">{c}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
