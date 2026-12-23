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
  /** False for screens whose diagram is read-only: lists selecting an orbital instead of the editing keys. */
  editable?: boolean;
};

export class ElectronConfigurationKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor(options?: ElectronConfigurationKeyboardHelpContentOptions) {
    const k = StringManager.getInstance().getKeyboardStrings();
    const editable = options?.editable !== false;
    const orbitals = new KeyboardHelpSection(k.headingStringProperty, [
      KeyboardHelpSectionRow.labelWithIcon(
        editable ? k.cycleStringProperty : k.selectStringProperty,
        KeyboardHelpIconFactory.iconOrIcon(TextKeyNode.space(), TextKeyNode.enter()),
      ),
      ...(editable
        ? [
            KeyboardHelpSectionRow.labelWithIcon(k.upStringProperty, new LetterKeyNode("U")),
            KeyboardHelpSectionRow.labelWithIcon(k.downStringProperty, LetterKeyNode.d()),
            KeyboardHelpSectionRow.labelWithIcon(
              k.removeStringProperty,
              KeyboardHelpIconFactory.iconOrIcon(TextKeyNode.delete(), TextKeyNode.backspace()),
            ),
          ]
        : []),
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
