export type TextParams = {
  text: string;
};

export const capitalize = ({ text }: TextParams) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
