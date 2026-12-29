// Common passwords of 10 characters or more. Shorter ones are refused by length already.
const COMMON = new Set(
  `1234567890 12345678910 123456789a 123456789q 1234567891 0123456789 0987654321 9876543210
  1q2w3e4r5t 1q2w3e4r5t6y 1qaz2wsx3edc 1qazxsw23edc q1w2e3r4t5 q1w2e3r4t5y6 qwertyuiop
  qwertyuiop123 qwerty1234 qwerty12345 qwerty123456 1234567qwerty 123qweasdzxc qazwsxedcrfv
  asdfghjkl1 asdfghjkl123 zxcvbnm123 abcdefghij abcdefghijk abcd123456 abc1234567 abc123abc123
  a123456789 aa12345678 aa123456789 password12 password123 password1234 password12345
  password123456 password@123 passw0rd123 p@ssw0rd123 p@ssword123 p@ssw0rd1234 passwordpassword
  mypassword mypassword1 newpassword changeme123 letmein123 letmein1234 welcome123 welcome1234
  welcome@123 iloveyou12 iloveyou123 iloveyou1234 iloveyou2 iloveyouso iloveyoubaby iloveyou143
  administrator admin12345 admin123456 admin@1234 administrator1 superman123 football123
  baseball123 basketball basketball1 basketball23 volleyball cheerleader cheerleading
  sunshine123 princess123 princess12 michael123 charlie123 jennifer123 jesus12345 jesuschrist
  jesuslovesme jesusislord godisgood1 godisgood123 godisgreat godislove1 godblessme blessed123
  thankyoujesus nigeria123 nigeria1234 nigeria@123 lagos12345 arsenal123 chelsea123 chelsea1234
  liverpool1 liverpool123 manchester manchester1 manchesterunited barcelona1 barcelona10
  realmadrid realmadrid7 pakistan123 computer123 internet123 samsung123 whatsapp123 facebook123
  secret1234 starwars123 pokemon1234 trustno1trustno1 qwe123qwe123 asd123asd123 zaq12wsxcde3
  1111111111 11111111111 0000000000 00000000000 1212121212 1122334455 1029384756 5555555555
  1357924680 2468013579 147258369a 7418529630 aptivance1 aptivance12 aptivance123`.split(/\s+/),
);

export function isCommonPassword(password: string): boolean {
  const lower = password.toLowerCase();
  return COMMON.has(lower) || /^(.)\1+$/.test(lower);
}
