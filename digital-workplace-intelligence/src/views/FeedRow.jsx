import React from "react";
import { VIEW_LABEL } from "../evidence.js";
import { Status, Conf, Icon, Arrow } from "../ui.jsx";

// Research/tool data provenance stays off the Today workspace.
export function FeedRow({ f, onOpen }) {
  return (
    <details className="feed">
      <summary>
        <Status>{f.mode}</Status>
        <b>{f.name}</b>
        <Conf level={f.confidence} />
        <span className="fd-next"><Icon k="next" size={12} /><span className="sr">Next step: </span>{f.nextShort}</span>
      </summary>
      <div className="feed-b">
        <p><span className="cap-l">Limitation</span>{f.limit}</p>
        <p><span className="cap-l">Next step</span>{f.next}</p>
        <p><span className="cap-l">Freshness</span><Icon k="date" size={12} /> {f.fresh}</p>
        <p><span className="cap-l">Used by</span>{f.used}</p>
        {onOpen && <button className="btn small" onClick={onOpen}>Open {VIEW_LABEL[f.view]} <Arrow /></button>}
      </div>
    </details>
  );
}
