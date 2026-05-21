import { memo } from "react";

function Heading({ value, test }: { value: number, test: () => void }) {
  console.log("Heading 渲染", value);

  return (
    <div>
      <p>{value}</p>
      <button onClick={test}>test</button>
    </div>
  );
}

export default memo(Heading);
