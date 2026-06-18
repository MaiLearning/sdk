import { Resource, type ViewerProps } from "mai-sdk";

class {{className}}Resource extends Resource {
  name = "{{pluginId}}";
  description = "TODO: Add description";

  viewer(props: ViewerProps) {
    return <div>{{className}} plugin is working!</div>;
  }
}

export default {{className}}Resource;
