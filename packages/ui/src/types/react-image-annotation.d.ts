declare module "react-image-annotation" {
  import type { ComponentType, CSSProperties } from "react";

  export interface AnnotationComponentProps {
    src?: string;
    alt?: string;
    annotations?: unknown[];
    type?: string;
    value?: unknown;
    /** Library passes partial annotation state; keep loose for app-specific shapes */
    onChange?: (annotation: any) => void;
    onSubmit?: (annotation: any) => void;
    disableAnnotation?: boolean;
    containerStyle?: CSSProperties;
    [key: string]: unknown;
  }

  const Annotation: ComponentType<AnnotationComponentProps>;
  export default Annotation;
}
