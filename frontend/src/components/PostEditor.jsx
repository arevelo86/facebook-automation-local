// PostEditor.jsx
import React, { useState } from "react";

export default function PostEditor({ onChange }) {

  const [text, setText] = useState("");

  return (
    <textarea
      placeholder="Escribe tu publicación"
      value={text}
      onChange={e => {
        setText(e.target.value);
        onChange(e.target.value);
      }}
    />
  );
}
