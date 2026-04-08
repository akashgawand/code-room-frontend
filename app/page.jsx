"use client"
import { Editor } from "@monaco-editor/react";
import * as Y from "yjs";
import { useRef, useMemo, useState } from "react";
export default function Home() {

  const editorRef = useRef(null);
  const providerRef = useRef(null);

  const [user, setUser] = useState("")
  const [userInput,setUserInput] = useState("")
  
  const handleUser = (e) => {
    e.preventDefault();
    setUser(userInput.trim());
  }

  const ydoc = useMemo(() => new Y.Doc(), []); // ydoc stores all the code and file in key value pair and we can use it to sync the code between different clients
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc]); // yText is the text that we want to sync between different clients and we can use it to bind the editor with the yText

  const handleMount = async (editor) => {
    editorRef.current = editor;

    const [{ MonacoBinding }, { SocketIOProvider }] = await Promise.all([
      import("y-monaco"),
      import("y-socket.io"),
    ]);

    providerRef.current?.destroy();

    const provider = new SocketIOProvider(
      "ws://localhost:8000",
      "monaco",
      ydoc,
      {
        autoConnect: true,
      }
    );
    providerRef.current = provider;

    new MonacoBinding(
      yText,
      editor.getModel(),
      new Set([editor]),
      provider.awareness
    );
  };

  if (!user) {
    return (
      <diV className="bg-background flex  items-center justify-center">
        <form action="" onSubmit={handleUser}>
          <input type="text" placeholder="Enter your Username " value={userInput} onChange={(e)=>{setUserInput(e.target.value)}}  />
          <button type="submit">Submit</button>
        </form>
      </diV>
    )
  }
  return (
    <main className="bg-background flex h-screen w-full p-8 gap-5 rounded-2xl">
      <div className="border bg-foreground border-white h-full w-1/4 p-8 rounded-2xl"></div>
      <div className="border border-white h-full w-3/4 p-2 bg-[#1e1e1e] rounded-2xl">
        <Editor
          height="100%"
          language="javascript"
          theme="vs-dark"
          defaultValue="// Write your code here"
          onMount={handleMount}
        />
      </div>
    </main>
  );
}
