export default function useControl(monaco, monacoEditor) {
  const insertText = text => {
    const line = monacoEditor.getPosition();
    const range = new monaco.Range(
      line.lineNumber,
      line.column,
      line.lineNumber,
      line.column
    );
    const options = {
      range: range,
      text: text,
      forceMoveMarkers: true
    };
    monacoEditor.executeEdits("my-source", [options]);
  };

  const setValue = str => {
    monacoEditor.setValue(str);
  };

  return {
    setValue,
    insertText
  };
}
