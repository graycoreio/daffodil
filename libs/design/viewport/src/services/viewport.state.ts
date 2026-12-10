/**
 * The state of a viewport, as held by `DaffViewportService`.
 */
export interface DaffViewportState {
  /**
   * The state of the sidebar on each side of the viewport.
   * A side is `undefined` until it is opened, closed, or toggled through the service.
   */
  sidebar: {
    right: undefined | { open: boolean };
    left: undefined | { open: boolean };
  };
}
