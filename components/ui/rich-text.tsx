/**
 * Renders a string with `**highlighted**` parts. Used for resume bullets so the key
 * metrics stand out: "cut load times by **15%**". Unmarked text renders as-is.
 */
export default function RichText({ text }: { text: string }) {
  // Odd indexes after the split are the parts that were wrapped in **.
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong
            key={i}
            className="bg-blue-50 px-0.5 font-medium text-blue-600"
          >
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
