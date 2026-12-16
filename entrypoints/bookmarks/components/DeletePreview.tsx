import Favicon from "@/components/Favicon";
import type { Bookmark } from "@/types";

interface Props {
  bookmarkItems: Bookmark[];
}

const DeletePreview = ({ bookmarkItems }: Props) => {
  return (
    <ul className="bg-canvas flex max-h-40 scrollbar-thin flex-col gap-2 overflow-y-auto rounded-[10px] px-3 py-2.5">
      {bookmarkItems.slice(0, 6).map((bookmarkItem) => (
        <li
          key={bookmarkItem.id}
          className="text-ink-2 flex min-w-0 items-center gap-2 text-[12.5px]"
        >
          <Favicon url={bookmarkItem.url} folderId={bookmarkItem.folderId} size={16} />
          <span className="truncate">{bookmarkItem.title}</span>
        </li>
      ))}

      {bookmarkItems.length > 6 && (
        <li className="text-muted text-xs">and {bookmarkItems.length - 6} more</li>
      )}
    </ul>
  );
};

export default DeletePreview;
