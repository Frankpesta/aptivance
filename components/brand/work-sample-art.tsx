// Drawn from design/Main.dc.html. Decoration: the caption beside each one carries the meaning.
import type { ReactNode } from "react";
import type { PortraitKey } from "./portraits";

export const workSampleArt: Record<PortraitKey, ReactNode> = {
  lead: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        People worth calling
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        Clinics in Lagos
      </text>
      <circle cx="40" cy="118" r="13" fill="var(--color-good-icon)" />
      <text x="64" y="116" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Practice manager
      </text>
      <text x="64" y="135" fontSize="14" fontWeight="400" fill="var(--color-ink-muted)">
        Replied, call Tuesday
      </text>
      <path d="M28 150H272" stroke="var(--color-rule)" strokeWidth="2" />
      <circle cx="40" cy="170" r="13" fill="var(--color-marigold)" />
      <text x="64" y="168" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Clinic owner
      </text>
      <text x="64" y="187" fontSize="14" fontWeight="400" fill="var(--color-ink-muted)">
        Second message sent
      </text>
      <path d="M28 202H272" stroke="var(--color-rule)" strokeWidth="2" />
      <circle cx="40" cy="222" r="13" fill="var(--color-marigold)" />
      <text x="64" y="220" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Head nurse
      </text>
      <text x="64" y="239" fontSize="14" fontWeight="400" fill="var(--color-ink-muted)">
        Knows the buyer
      </text>
      <path d="M28 254H272" stroke="var(--color-rule)" strokeWidth="2" />
      <circle cx="40" cy="274" r="13" fill="var(--color-line-strong)" />
      <text x="64" y="272" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Admin lead
      </text>
      <text x="64" y="291" fontSize="14" fontWeight="400" fill="var(--color-ink-muted)">
        Not this year
      </text>
      <path d="M28 306H272" stroke="var(--color-rule)" strokeWidth="2" />
      <path d="M28 322H272V380H28Z" fill="var(--color-petal)" />
      <text x="42" y="347" fontSize="16" fontWeight="600" fill="var(--color-kola)">
        40 found, 12 replied
      </text>
      <text x="42" y="368" fontSize="15" fontWeight="400" fill="var(--color-kola)">
        5 ready to talk
      </text>
    </>
  ),
  ea: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        Monday, sorted
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        Two clashes moved
      </text>
      <text x="28" y="119" fontSize="15" fontWeight="500" fill="var(--color-ink-muted)">
        8:30
      </text>
      <path d="M82 100H272V136H82Z" fill="var(--color-petal)" />
      <text x="94" y="124" fontSize="15" fontWeight="600" fill="var(--color-kola)">
        Brief on one page
      </text>
      <text x="28" y="163" fontSize="15" fontWeight="500" fill="var(--color-ink-muted)">
        9:00
      </text>
      <path d="M82 144H272V180H82Z" fill="var(--color-kola)" />
      <text x="94" y="168" fontSize="15" fontWeight="600" fill="var(--color-white)">
        Board call
      </text>
      <text x="28" y="207" fontSize="15" fontWeight="500" fill="var(--color-ink-muted)">
        10:30
      </text>
      <path d="M82 188H272V224H82Z" fill="var(--color-mist)" />
      <text x="94" y="212" fontSize="15" fontWeight="600" fill="var(--color-lagoon-deep)">
        Focus, no calls
      </text>
      <text x="28" y="251" fontSize="15" fontWeight="500" fill="var(--color-ink-muted)">
        13:00
      </text>
      <path d="M82 232H272V268H82Z" fill="var(--color-marigold)" />
      <text x="94" y="256" fontSize="15" fontWeight="600" fill="var(--color-kola-deep)">
        Lunch, investor
      </text>
      <text x="28" y="295" fontSize="15" fontWeight="500" fill="var(--color-ink-muted)">
        15:00
      </text>
      <path d="M82 276H272V312H82Z" fill="var(--color-berry)" />
      <text x="94" y="300" fontSize="15" fontWeight="600" fill="var(--color-white)">
        Car to airport
      </text>
      <text x="28" y="350" fontSize="16" fontWeight="600" fill="var(--color-kola)">
        If the flight is late
      </text>
      <text x="28" y="374" fontSize="16" fontWeight="400" fill="var(--color-ink)">
        Hotel holds until 23:00
      </text>
    </>
  ),
  crm: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        Sales in progress
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        No duplicates left
      </text>
      <text x="28" y="114" fontSize="15" fontWeight="600" fill="var(--color-ink)">
        New
      </text>
      <path d="M28 124h76v3h-76z" fill="var(--color-kola)" />
      <path d="M28 138h76v38h-76z" fill="var(--color-mist)" />
      <path d="M37 150h44v5h-44zM37 161h30v5h-30z" fill="var(--color-kola)" opacity=".7" />
      <path d="M28 184h76v38h-76z" fill="var(--color-mist)" />
      <path d="M37 196h44v5h-44zM37 207h30v5h-30z" fill="var(--color-kola)" opacity=".7" />
      <path d="M28 230h76v38h-76z" fill="var(--color-mist)" />
      <path d="M37 242h44v5h-44zM37 253h30v5h-30z" fill="var(--color-kola)" opacity=".7" />
      <text x="112" y="114" fontSize="15" fontWeight="600" fill="var(--color-ink)">
        Talking
      </text>
      <path d="M112 124h76v3h-76z" fill="var(--color-kola)" />
      <path d="M112 138h76v38h-76z" fill="var(--color-marigold)" />
      <path d="M121 150h44v5h-44zM121 161h30v5h-30z" fill="var(--color-kola)" opacity=".7" />
      <path d="M112 184h76v38h-76z" fill="var(--color-mist)" />
      <path d="M121 196h44v5h-44zM121 207h30v5h-30z" fill="var(--color-kola)" opacity=".7" />
      <text x="196" y="114" fontSize="15" fontWeight="600" fill="var(--color-ink)">
        Agreed
      </text>
      <path d="M196 124h76v3h-76z" fill="var(--color-kola)" />
      <path d="M196 138h76v38h-76z" fill="var(--color-lagoon)" />
      <path d="M205 150h44v5h-44zM205 161h30v5h-30z" fill="var(--color-white)" opacity=".7" />
      <path d="M28 298H272V380H28Z" fill="var(--color-petal)" />
      <text x="42" y="325" fontSize="16" fontWeight="600" fill="var(--color-kola)">
        Today’s reminders
      </text>
      <text x="42" y="347" fontSize="15" fontWeight="400" fill="var(--color-kola)">
        Call Mrs Ade, quote is 5
      </text>
      <text x="42" y="366" fontSize="15" fontWeight="400" fill="var(--color-kola)">
        days old
      </text>
    </>
  ),
  pm: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        Clinic fit-out
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        Plan, 12 weeks
      </text>
      <path d="M116 104V330" stroke="var(--color-rule)" strokeWidth="2" />
      <path d="M156 104V330" stroke="var(--color-rule)" strokeWidth="2" />
      <path d="M196 104V330" stroke="var(--color-rule)" strokeWidth="2" />
      <path d="M236 104V330" stroke="var(--color-rule)" strokeWidth="2" />
      <path d="M276 104V330" stroke="var(--color-rule)" strokeWidth="2" />
      <text x="28" y="134" fontSize="16" fontWeight="500" fill="var(--color-ink)">
        Survey
      </text>
      <path d="M116 118h60v22h-60z" fill="var(--color-lagoon)" />
      <text x="28" y="176" fontSize="16" fontWeight="500" fill="var(--color-ink)">
        Flooring
      </text>
      <path d="M150 160h84v22h-84z" fill="var(--color-rose)" />
      <text x="28" y="218" fontSize="16" fontWeight="500" fill="var(--color-ink)">
        Lighting
      </text>
      <path d="M206 202h56v22h-56z" fill="var(--color-marigold)" />
      <text x="28" y="260" fontSize="16" fontWeight="500" fill="var(--color-ink)">
        Fit-out
      </text>
      <path d="M186 244h86v22h-86z" fill="var(--color-berry)" />
      <text x="28" y="302" fontSize="16" fontWeight="500" fill="var(--color-ink)">
        Handover
      </text>
      <path d="M250 286h26v22h-26z" fill="var(--color-kola)" />
      <path d="M28 346H272" stroke="var(--color-kola)" strokeWidth="2" />
      <text x="28" y="374" fontSize="16" fontWeight="600" fill="var(--color-kola)">
        Opens 3 May
      </text>
    </>
  ),
  cust: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        When it goes wrong
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        Late delivery
      </text>
      <circle cx="38" cy="114" r="8" fill="var(--color-berry)" />
      <path d="M38 126V162" stroke="var(--color-line-strong)" strokeWidth="3" />
      <text x="60" y="113" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Say what you heard
      </text>
      <text x="60" y="133" fontSize="15" fontWeight="400" fill="var(--color-ink-soft)">
        “It came two days late.”
      </text>
      <circle cx="38" cy="174" r="8" fill="var(--color-berry)" />
      <path d="M38 186V222" stroke="var(--color-line-strong)" strokeWidth="3" />
      <text x="60" y="173" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Own it
      </text>
      <text x="60" y="193" fontSize="15" fontWeight="400" fill="var(--color-ink-soft)">
        “That is on us.”
      </text>
      <circle cx="38" cy="234" r="8" fill="var(--color-lagoon)" />
      <path d="M38 246V282" stroke="var(--color-line-strong)" strokeWidth="3" />
      <text x="60" y="233" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Fix it
      </text>
      <text x="60" y="253" fontSize="15" fontWeight="400" fill="var(--color-ink-soft)">
        “It is with you by noon.”
      </text>
      <circle cx="38" cy="294" r="8" fill="var(--color-good-icon)" />
      <text x="60" y="293" fontSize="16" fontWeight="600" fill="var(--color-ink)">
        Check in
      </text>
      <text x="60" y="313" fontSize="15" fontWeight="400" fill="var(--color-ink-soft)">
        Call the day after
      </text>
      <path d="M28 334H272V380H28Z" fill="var(--color-mist)" />
      <text x="42" y="363" fontSize="16" fontWeight="600" fill="var(--color-lagoon-deep)">
        Reply within the hour
      </text>
    </>
  ),
  prompt: (
    <>
      <text x="28" y="52" fontSize="23" fontWeight="700" fill="var(--color-kola)">
        Weekly report prompt
      </text>
      <text x="28" y="78" fontSize="16" fontWeight="400" fill="var(--color-ink-muted)">
        Version 4
      </text>
      <path d="M28 94H272V136H28Z" fill="var(--color-petal)" />
      <text x="40" y="112" fontSize="14" fontWeight="600" fill="var(--color-berry)">
        Role
      </text>
      <text x="40" y="129" fontSize="14" fontWeight="500" fill="var(--color-ink)">
        You write for busy managers
      </text>
      <path d="M28 144H272V186H28Z" fill="var(--color-petal)" />
      <text x="40" y="162" fontSize="14" fontWeight="600" fill="var(--color-berry)">
        Facts
      </text>
      <text x="40" y="179" fontSize="14" fontWeight="500" fill="var(--color-ink)">
        Use only the notes below
      </text>
      <path d="M28 194H272V236H28Z" fill="var(--color-petal)" />
      <text x="40" y="212" fontSize="14" fontWeight="600" fill="var(--color-berry)">
        Shape
      </text>
      <text x="40" y="229" fontSize="14" fontWeight="500" fill="var(--color-ink)">
        Decision first, five lines
      </text>
      <path d="M28 244H272V286H28Z" fill="var(--color-wait-bg)" />
      <text x="40" y="262" fontSize="14" fontWeight="600" fill="var(--color-berry)">
        Check
      </text>
      <text x="40" y="279" fontSize="14" fontWeight="500" fill="var(--color-ink)">
        List anything you guessed
      </text>
      <path d="M30 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M54 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M78 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M102 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M126 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M150 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M174 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M198 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M222 318l6 7 11-14" fill="none" stroke="var(--color-good-icon)" strokeWidth="4" />
      <path d="M248 310l12 14M260 310l-12 14" stroke="var(--color-bad-link)" strokeWidth="4" />
      <text x="28" y="356" fontSize="16" fontWeight="600" fill="var(--color-kola)">
        Tested on 10 real notes
      </text>
      <text x="28" y="376" fontSize="15" fontWeight="400" fill="var(--color-ink-muted)">
        9 good, 1 to fix
      </text>
    </>
  ),
};
