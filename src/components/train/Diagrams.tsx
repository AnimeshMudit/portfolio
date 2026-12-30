import type { CSSProperties } from 'react';
import { ARCHITECTURE } from './architecture';

/** One sheet per ride; the scroll draws it layer by layer, through CSS variables set by the page */
export default function Diagrams() {
  return (
    <>
      {ARCHITECTURE.map(({ id, title, why, stack, layers }) => (
        <figure key={id} className="train-arch" style={{ '--count': layers.length } as CSSProperties}>
          <div className="train-sheet">
            <figcaption>
              <span>Architecture</span>
              <strong>{title}</strong>
              <p>{why}</p>
              <ul>
                {stack.map(tool => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </figcaption>
            <ol>
              {layers.map((layer, index) => (
                <li key={layer.label} style={{ '--index': index } as CSSProperties}>
                  {layer.link && <p className="train-link">{layer.link}</p>}
                  <div className="train-layer">
                    <span>{layer.label}</span>
                    <div>
                      {layer.nodes.map(node => (
                        <p key={node.name} className={node.aside ? 'is-aside' : undefined}>
                          <strong>{node.name}</strong>
                          <small>{node.detail}</small>
                        </p>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </figure>
      ))}
    </>
  );
}
