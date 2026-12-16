export const downloadText = (
  content: string,
  filename: string,
  type = 'text/csv;charset=utf-8',
) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
