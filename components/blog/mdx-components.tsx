import Image from "next/image";
import * as runtime from "react/jsx-runtime";
import { HoverButton } from "@/components/ui/hover-button";

const MDXComponents = (code: string) => {
  const fn = new Function(code);
  return fn({ ...runtime }).default;
};

const components = {
  Image,
  HoverButton,
};

interface MdxProps {
  code: string;
}

interface ExtendedMdxProps extends MdxProps {
  components: object;
}

export function MDXContent({ code }: ExtendedMdxProps) {
  const Component = MDXComponents(code);
  // Server component that renders once per request/build, so re-creating the
  // compiled MDX component here can't cause state loss between re-renders.
  // eslint-disable-next-line react-hooks/static-components
  return <Component components={components} />;
}
