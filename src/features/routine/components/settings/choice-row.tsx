import { ErrorText } from "@/shared/components/error-text";
import type { IconName } from "@/shared/components/icon";
import { IconTile } from "@/shared/components/icon-tile";
import { ListRow } from "@/shared/components/list-row";
import { SegmentedControl, type SegmentedOption } from "@/shared/components/segmented-control";

type ChoiceRowProps<Value extends string | number> = {
  icon: IconName;
  title: string;
  description: string;
  options: SegmentedOption<Value>[];
  value: Value;
  error: string | null;
  onChange: (value: Value) => void;
};

export function ChoiceRow<Value extends string | number>({ icon, title, description, options, value, error, onChange }: ChoiceRowProps<Value>) {
  return (
    <>
      <ListRow leading={<IconTile icon={icon} />} title={title} description={description} />
      <SegmentedControl options={options} value={value} onChange={onChange} />
      {error && <ErrorText message={error} />}
    </>
  );
}
