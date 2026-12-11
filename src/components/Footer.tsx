export function Footer() {
  const link = "underline decoration-line underline-offset-2 hover:text-ink";
  return (
    <footer className="py-8 text-xs text-faint">
      <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-4 sm:flex-row sm:justify-between sm:px-6">
        <p>
          Kaizen <span lang="ja">改善</span> · un peu mieux chaque jour
        </p>
        <p>
          Tracés{" "}
          <a className={link} href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer">
            KanjiVG
          </a>{" "}
          (CC BY-SA 3.0) · Dessins{" "}
          <a className={link} href="https://github.com/microsoft/fluentui-emoji" target="_blank" rel="noreferrer">
            Fluent Emoji
          </a>{" "}
          (MIT)
        </p>
      </div>
    </footer>
  );
}
