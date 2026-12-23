import { DerivedProperty, DynamicProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { StringUtils } from "scenerystack/phetcommon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { StringManager } from "../../i18n/StringManager.js";
import type { ConfigurationModel, Message } from "../model/ConfigurationModel.js";
import {
  configuration,
  type Diagram,
  electronCount,
  formatCharge,
  IONS,
  SUBSHELLS,
  species,
  subshellCounts,
} from "../model/Configurations.js";
import { electronCountProperties, fillElectronCount } from "./electronCountText.js";

/** Model messages plus the screen-specific idle prompts that stand in for "ready". */
export type StatusKey = Message | "explore" | "ionReady" | "choose";

/** True when the electron count is (or gives away) the answer, so no text may state it. */
const isCountHidden = (model: ConfigurationModel): boolean =>
  model.kind === "detective" && (model.challenge?.kind === "identify" || model.challenge?.kind === "isoelectronic");

/** "6 electrons in diagram: 1s² 2s² 2p²." for announcements, without the count while it is the answer. */
export function diagramText(model: ConfigurationModel, diagram: Diagram): string {
  const responses = StringManager.getInstance().getA11yStrings().common.responses;
  const pattern = isCountHidden(model)
    ? responses.diagramNoCountStringProperty
    : responses.diagramUpdatedStringProperty;
  return StringUtils.fillIn(pattern.value, {
    electrons: fillElectronCount(electronCount(diagram)),
    configuration: configuration(subshellCounts(diagram)),
  });
}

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
    [patternProperty, model.countProperty, model.zProperty, model.chargeProperty, ...electronCountProperties()],
    (p, count, z, q) => StringUtils.fillIn(p, { target: fillElectronCount(z - q), count }),
  );
  // Check outlines the faulty subshells on the diagram; screen readers get their names after the message.
  const accessibleProperty = new DerivedProperty(
    [property, model.marksProperty, StringManager.getInstance().getA11yStrings().common.faultySubshellsStringProperty],
    (text, marks, pattern) => {
      const faulty = SUBSHELLS.filter((_, i) => marks[i] === "fault").map((subshell) => subshell.name);
      return faulty.length > 0 ? `${text} ${StringUtils.fillIn(pattern, { subshells: faulty.join(", ") })}` : text;
    },
  );
  return {
    keyProperty: keyProperty as TReadOnlyProperty<StatusKey>,
    property,
    /** The status plus the names of the subshells Check marked as faulty. */
    accessibleProperty,
    dispose: () => {
      accessibleProperty.dispose();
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
  private readonly detailsPatternProperty: TReadOnlyProperty<string>;
  private readonly status: ReturnType<typeof statusText>;
  public constructor(model: ConfigurationModel) {
    const a11yStrings = StringManager.getInstance().getA11yStrings();
    const a11y = a11yStrings.common;
    const screenSummary = a11yStrings[screenKeyFor(model.kind)].screenSummary;
    const unknownStringProperty = StringManager.getInstance().getCommonStrings().unknownStringProperty;
    const status = statusText(model);
    const detailsPatternProperty = new DerivedProperty(
      [
        model.challengeIndexProperty,
        a11y.currentDetailsStringProperty,
        a11y.currentDetailsNoCountStringProperty,
        a11y.currentElementDetailsStringProperty,
        a11y.currentIonDetailsStringProperty,
      ],
      (_challengeIndex, target, targetNoCount, element, ion) =>
        model.kind === "patterns"
          ? element
          : model.kind === "ions"
            ? ion
            : isCountHidden(model)
              ? targetNoCount
              : target,
    );
    const detailsProperty = new DerivedProperty(
      [
        model.zProperty,
        model.chargeProperty,
        model.countProperty,
        model.diagramProperty,
        status.accessibleProperty,
        detailsPatternProperty,
        unknownStringProperty,
        model.ionIndexProperty,
        model.challengeIndexProperty,
        ...electronCountProperties(),
      ],
      (z, q, count, diagram, feedback, pattern, unknown, ionIndex, _challengeIndex) => {
        const hidden = model.kind === "detective" && model.challenge?.kind === "identify";
        const ion = IONS[ionIndex];
        return StringUtils.fillIn(pattern, {
          species: hidden ? unknown : species(z, q),
          z: hidden ? "?" : z,
          charge: formatCharge(q),
          target: ion ? species(ion.z, ion.q) : "",
          electrons: fillElectronCount(count),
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
    this.detailsPatternProperty = detailsPatternProperty;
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
    this.detailsPatternProperty.dispose();
    this.status.dispose();
  }
}
