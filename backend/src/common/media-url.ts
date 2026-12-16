import { applyDecorators } from '@nestjs/common';
import { Matches, MaxLength } from 'class-validator';

/** An http(s) link, or one of the images bundled with the site. */
export const IsMediaUrl = (options?: { each?: boolean }) =>
  applyDecorators(
    MaxLength(2000, options),
    Matches(/^(https?:\/\/[^\s/]+\S*|\/images\/[\w.-]+)$/, {
      ...options,
      message: 'Media links must start with http:// or https://',
    }),
  );
