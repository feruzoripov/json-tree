import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Fira_Mono, Montserrat } from "next/font/google";
import { PageSEO } from "@/components/PageSEO";
import { classNames } from "@/utility/classNames";
import { Allotment } from "allotment";
import EditorInfobar from "@/components/EditorInfobar";
import "allotment/dist/style.css";
import { useApp } from "@/store/useApp";
import Navbar from "@/components/Navbar";
import { useTree } from "@/store/useTree";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useStored } from "@/store/useStored";
import FileBrowser from "@/components/FileBrowser";

const montserrat = Montserrat({ subsets: ["latin"] });

export const firaMono = Fira_Mono({
  weight: ["500"],
  subsets: ["latin"],
});

const TreeEditor = dynamic(() => import("@/components/TreeEditor"), {
  ssr: false,
});

export default function Home() {
  const { isReady } = useRouter();
  const setContents = useApp((state) => state.setContents);
  const fullscreen = useTree((state) => state.fullscreen);
  const toggleFullscreen = useTree((state) => state.toggleFullscreen);
  const lightmode = useStored((state) => state.lightmode);

  const { isScreenLessThan } = useBreakpoint(768);

  useEffect(() => {
    if (lightmode) {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  }, [lightmode]);

  useEffect(() => {
    if (isReady) {
      // Start with empty state — user picks a file from the explorer
      setContents({ contents: "", hasChanges: false });
    }
  }, [isReady, setContents]);

  useEffect(() => {
    if (isScreenLessThan) toggleFullscreen(true);
  }, [isScreenLessThan, toggleFullscreen]);

  return (
    <div className="h-screen">
      <PageSEO
        title="Disease Tree Visualizer"
        description="Visualize and edit disease trial JSON data as interactive graphs"
      />
      <div
        className={classNames(
          montserrat.className,
          "h-[calc(100vh-28px)] overflow-hidden",
        )}
      >
        <Navbar />
        <main className="flex h-[calc(100vh-84px)] w-full flex-col md:flex-row">
          <Allotment
            className="!relative flex h-[calc(100vh-84px)]"
            proportionalLayout={false}
          >
            <Allotment.Pane
              className="h-full border-r border-zinc-200 bg-white dark:border-zinc-700 dark:bg-vsdark-500"
              preferredSize={240}
              minSize={180}
              maxSize={350}
              visible={!fullscreen && !isScreenLessThan}
            >
              <FileBrowser />
            </Allotment.Pane>
            <Allotment.Pane
              minSize={0}
              maxSize={isScreenLessThan && !fullscreen ? 0 : Infinity}
              className="flex w-full items-center justify-center"
            >
              <TreeEditor />
            </Allotment.Pane>
          </Allotment>
        </main>
      </div>
      <EditorInfobar />
    </div>
  );
}
