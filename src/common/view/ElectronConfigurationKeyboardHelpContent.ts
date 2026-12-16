/**
 * Keyboard help shared by all screens: the orbital-diagram keys, spinner, slider, optional time controls, combo box and basic actions.
 */
import {
  BasicActionsKeyboardHelpSection,
  ComboBoxKeyboardHelpSection,
  KeyboardHelpIconFactory,
  KeyboardHelpSection,
  KeyboardHelpSectionRow,
  LetterKeyNode,
  SliderControlsKeyboardHelpSection,
  SpinnerControlsKeyboardHelpSection,
  TextKeyNode,
  TimeControlsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";

export type ElectronConfigurationKeyboardHelpContentOptions = {
  /** Adds the time-controls section for screens with a play/pause button. */
  includeTimeControls?: boolean;
};

export class ElectronConfigurationKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor(options?: ElectronConfigurationKeyboardHelpContentOptions) {
    const k = StringManager.getInstance().getStrings().keyboard;
    const orbitals = new KeyboardHelpSection(k.headingStringProperty, [
      KeyboardHelpSectionRow.labelWithIcon(
        k.cycleStringProperty,
        KeyboardHelpIconFactory.iconOrIcon(TextKeyNode.space(), TextKeyNode.enter()),
      ),
      KeyboardHelpSectionRow.labelWithIcon(k.upStringProperty, new LetterKeyNode("U")),
      KeyboardHelpSectionRow.labelWithIcon(k.downStringProperty, LetterKeyNode.d()),
      KeyboardHelpSectionRow.labelWithIcon(
        k.removeStringProperty,
        KeyboardHelpIconFactory.iconOrIcon(TextKeyNode.delete(), TextKeyNode.backspace()),
      ),
    ]);
    super(
      [orbitals, new SpinnerControlsKeyboardHelpSection(), new SliderControlsKeyboardHelpSection()],
      [
        ...(options?.includeTimeControls ? [new TimeControlsKeyboardHelpSection()] : []),
        new ComboBoxKeyboardHelpSection(),
        new BasicActionsKeyboardHelpSection({ withCheckboxContent: true }),
      ],
    );
  }
}
