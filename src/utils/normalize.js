// Function to display the results in tabs.

export function normalizeType(item) {
  if (item === "file") return "files";
  if (item === "person") return "people";
  if (item === "chat") return "chats";
  if (item === "list") return "lists";
  return item;
}