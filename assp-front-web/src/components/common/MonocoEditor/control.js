export default function useControl(monaco, monacoEditor) {
  const insertText = text => {
    const line = monacoEditor.value.getPosition();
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
    monacoEditor.value.executeEdits("my-source", [options]);
  };

  const setValue = str => {
    monacoEditor.value.setValue(str);
  };

  return {
    setValue,
    insertText
  };
}
