# Independent fixed-point audit in Blood

The research compiler is [jkindrix/blood at 3ceccbd](https://github.com/jkindrix/blood/tree/3ceccbd2d0a57d43bf6d45a197fdc90d553eddf2). This is an optional Linux x86-64 check. Use the pinned checkout's bootstrap directory, GCC and LLVM 19. The adapter verifies compiler and runtime SHA-256 before use. Review any downloaded compiler before running it.

```sh
BLOOD_BOOT=/path/to/blood/bootstrap LLC=llc-19 python3 -m checks.blood
```

The template receives integer literals from the two original arms of each validation tensor, each rounded separately to millionths. The Blood loop computes the signed sum, positive and negative world counts over four paired cells. In 768 cell comparisons per study, totals were 813142 (99 positive, 93 negative) and 10755715 (98 positive, 94 negative). Divide totals by 768 million for the approximate primary means. Rounding can change near ties. The adapter checks both counts, the integer sum and the 10⁻⁶ error bound against the report. This verifies arithmetic and layout under the shared fixture. It cannot verify upstream scientific assumptions, the confidence interval, or the fixture loader independently.
