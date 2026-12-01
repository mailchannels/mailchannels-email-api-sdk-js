import type { CompletionEntry } from "./collect-entries";

const renderShellOptions = (entries: CompletionEntry[]) => {
  const cases = entries.map(entry => `    "${entry.path}")
      subcommands=(${entry.subcommands.join(" ")})
      flags=(${entry.flags.join(" ")})
      value_flags=(${entry.valueFlags.join(" ")})
      ;;`).join("\n");

  return `_mailchannels_options() {
  case "$1" in
${cases}
  esac
}

_mailchannels_candidates() {
  local current="$1" command_path=mailchannels word needs_value='' IFS=' '
  local -a subcommands flags value_flags
  shift
  _mailchannels_options "$command_path"

  for word in "$@"; do
    if [[ -n "$needs_value" ]]; then
      needs_value=''
      continue
    fi

    case "$word" in
      --) return 0 ;;
      -*)
        case " \${value_flags[*]} " in
          *" $word "*) needs_value=1 ;;
        esac
        ;;
      *)
        if (( \${#subcommands[@]} )); then
          case " \${subcommands[*]} " in
            *" $word "*)
              command_path="$command_path $word"
              _mailchannels_options "$command_path"
              ;;
            *) return 0 ;;
          esac
        fi
        ;;
    esac
  done

  if [[ -z "$needs_value" ]]; then
    if [[ "$current" == -* ]] || (( ! \${#subcommands[@]} )); then
      printf '%s\\n' "\${flags[@]}"
    else
      printf '%s\\n' "\${subcommands[@]}"
    fi
  fi
}
`;
};

export const renderBash = (entries: CompletionEntry[]) => {
  return `${renderShellOptions(entries)}
_mailchannels_dequote() {
  local word="$1" quote='' character next index
  REPLY=''

  for (( index = 0; index < \${#word}; index++ )); do
    character="\${word:index:1}"
    if [[ "$character" == "$quote" ]]; then
      quote=''
      continue
    elif [[ -z "$quote" && ( "$character" == "'" || "$character" == '"' ) ]]; then
      quote="$character"
      continue
    elif [[ "$character" == '\\' && "$quote" != "'" ]]; then
      next="\${word:index+1:1}"
      if [[ -n "$next" && ( -z "$quote" || "$next" == ['"\\$\`'] || "$next" == $'\\n' ) ]]; then
        character="$next"
        (( index += 1 ))
        [[ "$character" == $'\\n' ]] && continue
      fi
    fi
    REPLY+="$character"
  done
}

_mailchannels() {
  local line="\${COMP_LINE:0:COMP_POINT}" word="$2" fragment index REPLY candidate
  local -a words=()

  # Readline splits adjacent characters such as = and : into separate words.
  line="\${line%"$word"}"
  for (( index = COMP_CWORD - 1; index > 0; index-- )); do
    if [[ "$line" == *[[:space:]] ]]; then
      _mailchannels_dequote "$word"
      words=("$REPLY" "\${words[@]}")
      word=''
      line="\${line%"\${line##*[![:space:]]}"}"
    fi

    fragment="\${COMP_WORDS[index]}"
    word="$fragment$word"
    line="\${line%"$fragment"}"
  done
  _mailchannels_dequote "$word"
  words=("$REPLY" "\${words[@]}")

  local current_index=$(( \${#words[@]} - 1 ))
  local current="\${words[current_index]}"
  COMPREPLY=()
  while IFS= read -r candidate; do
    if [[ "$candidate" == "$current"* ]]; then
      COMPREPLY+=("$candidate")
    fi
  done < <(_mailchannels_candidates "$current" "\${words[@]:0:current_index}")
}

complete -o default -F _mailchannels mailchannels
`;
};

export const renderZsh = (entries: CompletionEntry[]) => {
  return `${renderShellOptions(entries)}
_mailchannels() {
  local candidate
  local -a candidates
  # Zsh retains shell quoting in completed words.
  while IFS= read -r candidate; do
    candidates+=("$candidate")
  done < <(_mailchannels_candidates "$PREFIX" "\${(@Q)words[@]:1:$((CURRENT - 2))}")
  compadd -a candidates || _files
}

compdef _mailchannels mailchannels
`;
};

export const renderFish = (entries: CompletionEntry[]) => {
  const quote = (value: string): string =>
    `'${value.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;
  const cases = entries.map(({ path, subcommands, valueFlags }) => {
    const commands = ["set subcommands", ...subcommands.map(quote)].join(" ");
    const options = ["set value_flags", ...valueFlags.map(quote)].join(" ");
    return `            case ${quote(path)}
                ${commands}
                ${options}`;
  }).join("\n");

  const completions = entries.flatMap(({ path, subcommands, flags, valueFlags }) => {
    const condition = quote(`__mailchannels_at_path ${quote(path)}`);
    const prefix = `complete -c mailchannels -n ${condition}`;
    const options = flags.map((flag) => {
      const long = flag.startsWith("--");
      const name = quote(flag.slice(long ? 2 : 1));
      const option = long ? "-l" : "-s";
      const requiresValue = valueFlags.includes(flag) ? " -r" : "";
      return `${prefix} ${option} ${name}${requiresValue}`;
    });

    if (subcommands.length) {
      options.push(`${prefix} -f -a ${quote(subcommands.join(" "))}`);
    }

    return options;
  }).join("\n");

  return `function __mailchannels_at_path --argument-names expected_path
    # Tokenize without expanding argument values and support Fish 3.x.
    set -l words (commandline -opc)
    set -l path mailchannels
    set -l needs_value 0

    for word in $words[2..-1]
        if test $needs_value -eq 1
            set needs_value 0
            continue
        end

        set -l subcommands
        set -l value_flags
        switch "$path"
${cases}
        end

        switch "$word"
            case --
                return 1
            case '-*'
                if contains -- "$word" $value_flags
                    set needs_value 1
                end
            case '*'
                if set -q subcommands[1]
                    contains -- "$word" $subcommands; or return 1
                    set path "$path $word"
                end
        end
    end

    # Fish can suggest flags for a dash-prefixed value even with -r.
    test $needs_value -eq 0; and test "$path" = "$expected_path"
end

${completions}
`;
};

export const renderPowerShell = (entries: CompletionEntry[]) => {
  const quoteList = (items: string[]): string => items.map(item => `'${item}'`).join(", ");
  const table = entries.map(({ path, subcommands, flags, valueFlags }) => `    '${path}' = @{
      Subcommands = @(${quoteList(subcommands)})
      Flags = @(${quoteList(flags)})
      ValueFlags = @(${quoteList(valueFlags)})
    }`).join("\n");

  return `Register-ArgumentCompleter -Native -CommandName @(
  'mailchannels', 'mailchannels.exe', 'mailchannels.cmd', 'mailchannels.ps1'
) -ScriptBlock {
  param([string]$wordToComplete, $commandAst, $cursorPosition)

  $optionsByPath = @{
${table}
  }
  $path = 'mailchannels'
  $options = $optionsByPath[$path]
  $needsValue = $false

  foreach ($element in ($commandAst.CommandElements | Select-Object -Skip 1)) {
    if ($element.Extent.EndOffset -ge $cursorPosition) { break }
    if ($needsValue) {
      $needsValue = $false
      continue
    }

    $word = $element.Extent.Text
    if ($element -is [System.Management.Automation.Language.StringConstantExpressionAst]) {
      $word = $element.Value
    }

    if ($word -eq '--') { return }
    if ($word.StartsWith('-')) {
      $needsValue = $options.ValueFlags -ccontains $word
    }
    elseif ($options.Subcommands.Count) {
      if ($options.Subcommands -cnotcontains $word) { return }
      $path = "$path $word"
      $options = $optionsByPath[$path]
    }
  }

  if ($needsValue) { return }
  $candidates = $options.Subcommands
  if ($wordToComplete.StartsWith('-') -or !$candidates.Count) {
    $candidates = $options.Flags
  }
  foreach ($candidate in $candidates) {
    if ($candidate.StartsWith($wordToComplete, [StringComparison]::OrdinalIgnoreCase)) {
      [System.Management.Automation.CompletionResult]::new(
        $candidate, $candidate, 'ParameterValue', $candidate
      )
    }
  }
}
`;
};
