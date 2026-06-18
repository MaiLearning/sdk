import type { ReactNode } from "react";

export interface ViewerProps {
  resourceId?: string;
  courseId?: string;
  data?: unknown;
}

export abstract class Resource {
  abstract name: string;
  abstract description: string;
  abstract viewer(props: ViewerProps): ReactNode;
}
