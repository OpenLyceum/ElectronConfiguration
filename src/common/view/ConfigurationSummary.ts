import { DerivedProperty, DynamicProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { ConfigurationModel, Message } from "../model/ConfigurationModel.js";
import { configuration, formatCharge, species, subshellCounts } from "../model/Configurations.js";

/** Model messages plus the screen-specific idle prompts that stand in for "ready". */
export type StatusKey = Message | "explore" | "ionReady" | "choose";
export function statusText(model: ConfigurationModel) {
  const messages = StringManager.getInstance().getMessageStrings();
  // "ready" is the idle prompt; its wording depends on what the screen (or current challenge) asks for, so
  // screens without a Check button never invite the student to "check your prediction".
  const keyProperty = new DerivedProperty(
    [model.messageProperty, model.challengeIndexProperty],
    (message): StatusKey => {
      if (message !== "ready") {
        return message;
      }
      if (model.kind === "patterns") {
        return "explore";
      }
      if (model.kind === "ions") {
        return "ionReady";
      }
      const challenge = model.kind === "detective" ? model.challenge?.kind : undefined;
      return challenge === "identify" || challenge === "isoelectronic" || challenge === "classify" ? "choose" : "ready";
    },
  );
  const patternProperty = new DynamicProperty(keyProperty, {
    derive: (k: typeof keyProperty.value) => messages[`${k}StringProperty`],
  });
  const property = new DerivedProperty(
    [patternProperty, model.countProperty, model.zProperty, model.chargeProperty],
    (p, count, z, q) => StringUtils.fillIn(p, { target: z - q, count }),
  );
  return {
    keyProperty: keyProperty as TReadOnlyProperty<StatusKey>,
    property,
    dispose: () => {
      property.dispose();
      patternProperty.dispose();
      keyProperty.dispose();
    },
  };
}
/** Maps each model kind to its `screens` / `a11y.<screenKey>` key. */
const screenKeyFor = (kind: ConfigurationModel["kind"]) => {
  switch (kind) {
    case "fill":
      return "fillOrbitals";
    case "patterns":
      return "periodicPatterns";
    case "ions":
      return "ions";
    case "detective":
      return "configurationDetective";
  }
};

export class ConfigurationSummary extends ScreenSummaryContent {
  private readonly detailsProperty: TReadOnlyProperty<string>;
  private readonly status: ReturnType<typeof statusText>;
  public constructor(model: ConfigurationModel) {
    const a11yStrings = StringManager.getInstance().getA11yStrings();
    const a11y = a11yStrings.common;
    const screenSummary = a11yStrings[screenKeyFor(model.kind)].screenSummary;
    const unknownStringProperty = StringManager.getInstance().getCommonStrings().unknownStringProperty;
    const status = statusText(model);
    const detailsProperty = new DerivedProperty(
      [
        model.zProperty,
        model.chargeProperty,
        model.countProperty,
        model.diagramProperty,
        status.property,
        a11y.currentDetailsStringProperty,
        unknownStringProperty,
        model.challengeIndexProperty,
      ],
      (z, q, count, diagram, feedback, patternProperty, unknown) => {
        const hidden = model.kind === "detective" && model.challenge?.kind === "identify";
        return StringUtils.fillIn(patternProperty, {
          species: hidden ? unknown : species(z, q),
          z: hidden ? "?" : z,
          charge: formatCharge(q),
          count,
          configuration: configuration(subshellCounts(diagram)),
          status: feedback,
        });
      },
    );
    super({
      playAreaContent: screenSummary.playAreaStringProperty,
      controlAreaContent: screenSummary.controlAreaStringProperty,
      currentDetailsContent: detailsProperty,
      interactionHintContent: screenSummary.interactionHintStringProperty,
    });
    this.detailsProperty = detailsProperty;
    this.status = status;
  }
  public override dispose(): void {
    this.setPlayAreaContent(null);
    this.setControlAreaContent(null);
    this.setCurrentDetailsContent(null);
    this.setInteractionHintContent(null);
    for (const child of this.children.slice()) {
      child.disposeSubtree();
    }
    super.dispose();
    this.detailsProperty.dispose();
    this.status.dispose();
  }
}
