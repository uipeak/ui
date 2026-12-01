// UI Peak access control. This is the ONE place that decides who may copy code.
//
// Today (early access): free components copy straight away; premium ones always
// send the visitor to "Get early access".
// Later (subscriptions): replace canCopy() with a real check, for example a call to
// your backend that returns true for a signed-in subscriber. Nothing else changes.
export const UIPeakAccess = {
  // Premium components, by id.
  premium: new Set(["web-loader", "magnetic-smear", "fire-cursor", "glass-tab-bar", "smart-field", "carousel", "dialog", "toast"]),
  // Premium looks inside otherwise free components: [control key, value].
  premiumStyles: [["effect", "ascii"]],

  isPremium(id, view) {
    if (this.premium.has(id)) return true;
    return !!view && this.premiumStyles.some(([key, value]) => view.querySelector(`[data-ctl="${key}"] [data-v="${value}"][aria-pressed="true"]`));
  },

  // Return true when this visitor may copy premium code.
  async canCopy(id) {
    return false;
  },
};
