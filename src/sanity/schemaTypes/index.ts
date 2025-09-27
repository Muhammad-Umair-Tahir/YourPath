import {type SchemaTypeDefinition} from "sanity";
import {featureSchema} from "./features";
import {timelineSchema} from "./timeline";

export const schema: {types: SchemaTypeDefinition[]} = {
  types: [featureSchema, timelineSchema],
};
