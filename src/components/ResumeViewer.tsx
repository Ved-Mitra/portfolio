"use client";

import { Download, ExternalLink, Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function ResumeViewer() {
  const [numPages, setNumPages] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(820);
  const [zoom, setZoom] = useState<number>(1);
  const [loadError, setLoadError] = useState<boolean>(false);

  useEffect(() => {
    const updateWidth = () => {
      const target = Math.min(window.innerWidth - 48, 860);
      setContainerWidth(Math.max(280, target));
    };

    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const renderedWidth = Math.round(containerWidth * zoom);

  return (
    <div className="flex flex-col bg-surface">
      {/* Swiss Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-subtle/60 px-5 py-3 sm:px-7">
        <div className="flex items-center gap-3 font-mono text-xs text-muted">
          <span className="tabular-nums">
            {numPages > 0
              ? `Pages: ${String(numPages).padStart(2, "0")}`
              : "Document: /resume-main.pdf"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-[3px] border border-border bg-background">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              title="Reset zoom"
              className="inline-flex h-8 items-center gap-1 border-x border-border px-2.5 font-mono text-[11px] text-foreground tabular-nums hover:bg-surface-subtle cursor-pointer"
            >
              <span>{Math.round(zoom * 100)}%</span>
              {zoom !== 1 && <RotateCcw className="h-2.5 w-2.5 text-subtle" />}
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <a
            href="/resume-main.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-border bg-background px-3 font-mono text-xs text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open raw</span>
          </a>

          <a
            href="/resume-main.pdf"
            download="Ved_Mitra_Verma_Resume.pdf"
            className="inline-flex h-8 items-center gap-1.5 rounded-[3px] bg-foreground px-3.5 font-mono text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </a>
        </div>
      </div>

      {/* PDF Canvas Area */}
      <div className="flex justify-center overflow-x-auto bg-background/40 p-4 sm:p-8">
        {loadError ? (
          <div className="flex w-full max-w-3xl flex-col items-center gap-4 border border-border bg-surface p-6 text-center">
            <object
              data="/resume-main.pdf"
              type="application/pdf"
              className="h-[720px] w-full border border-border"
            >
              <p className="py-12 font-mono text-xs text-muted">
                Unable to render PDF inline in this browser.{" "}
                <a href="/resume-main.pdf" className="text-accent underline">
                  Open or download /resume-main.pdf
                </a>
                .
              </p>
            </object>
          </div>
        ) : (
          <Document
            file="/resume-main.pdf"
            onLoadSuccess={({ numPages: count }) => {
              setNumPages(count);
              setLoadError(false);
            }}
            onLoadError={() => setLoadError(true)}
            className="flex flex-col gap-6"
            loading={
              <div className="flex h-[560px] w-full min-w-[280px] max-w-[820px] items-center justify-center border border-border bg-surface font-mono text-xs text-subtle">
                Loading /resume-main.pdf...
              </div>
            }
          >
            {Array.from({ length: numPages }, (_, index) => (
              <div
                key={`page_${index + 1}`}
                className="overflow-hidden border border-border bg-white shadow-sm"
              >
                <Page
                  pageNumber={index + 1}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  width={renderedWidth}
                />
              </div>
            ))}
          </Document>
        )}
      </div>
    </div>
  );
}
