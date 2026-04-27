import { FC, memo } from "react";
import { CustomNodeProps } from "@/core/node";
import { ForeignNodeWrapper } from "@/core/node/NodeComponents/ForeignNodeWrapper";
import { TextRenderer } from "@/core/node/TextRenderer";
import { getValueColor } from "@/core/node/NodeComponents/getColors";
import { classNames } from "@/utility/classNames";
import { useNodeEdit } from "@/store/useNodeEdit";

const Node: FC<CustomNodeProps> = ({ node, x, y }) => {
  const { id, text, width, height, data, path } = node;
  const openEdit = useNodeEdit((s) => s.openEdit);

  if (data.isEmpty) return null;

  // Filter out object/array key entries (those with {n} or [n] suffixes)
  const editablePairs: [string, string][] = text.filter(
    (val: any) =>
      !String(val[1]).match(/^\{\d+\}$/) && !String(val[1]).match(/^\[\d+\]$/),
  );

  const handleClick = () => {
    if (editablePairs.length > 0) {
      openEdit({ nodeId: id, pairs: editablePairs, nodePath: path });
    }
  };

  return (
    <ForeignNodeWrapper
      isObject
      width={width}
      height={height}
      onClick={handleClick}
    >
      <span className="flex h-full items-center">
        <span className="flex flex-col" style={{ fontSize: "12px" }}>
          {text.map((val: any, idx: any) => {
            const keyStr = JSON.stringify(val[0]).replaceAll('"', "");
            const valStr = String(val[1]);

            return (
              <span
                key={idx}
                data-key={JSON.stringify(val)}
                data-type={JSON.stringify(val[1])}
                data-x={x}
                data-y={y + idx * 17.8}
                className="block overflow-hidden text-ellipsis whitespace-nowrap px-3 text-xs"
              >
                <span className="inline overflow-hidden text-ellipsis whitespace-nowrap text-[crimson] dark:text-[#5eb9eb]">
                  {keyStr}:{" "}
                </span>
                <TextRenderer
                  classNames={classNames(getValueColor(valStr))}
                  innerText={valStr}
                />
              </span>
            );
          })}
        </span>
      </span>
    </ForeignNodeWrapper>
  );
};

function propsAreEqual(prev: CustomNodeProps, next: CustomNodeProps) {
  return (
    String(prev.node.text) === String(next.node.text) &&
    prev.node.width === next.node.width
  );
}

export const ObjectNode = memo(Node, propsAreEqual);
