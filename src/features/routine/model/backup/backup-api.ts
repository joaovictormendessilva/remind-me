import { Directory, File, Paths } from "expo-file-system";
import { shareAsync } from "expo-sharing";

type WriteFileParams = {
  name: string;
  text: string;
};

type ShareFileParams = {
  uri: string;
};

const writeFile = ({ name, text }: WriteFileParams) => {
  const folder = new Directory(Paths.cache, "backup");
  if (folder.exists) folder.delete();
  folder.create();

  const file = new File(folder, name);
  file.write(text);

  return file.uri;
};

const shareFile = ({ uri }: ShareFileParams) => shareAsync(uri, { mimeType: "application/json" });

const pickFile = async () => {
  const { result } = await File.pickFileAsync({ mimeTypes: ["application/json", "text/plain", "application/octet-stream"] });

  return result;
};

export const backupApi = {
  writeFile,
  shareFile,
  pickFile,
};
