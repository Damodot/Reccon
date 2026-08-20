/* ============================================================
   Level 6 labs — answer gate.
   Each task's solution is hidden until the student submits their
   OWN answer. After submitting, the answer is locked (no edits) and
   the solution + the logic behind it is revealed. State persists in
   localStorage so a refresh can't undo the lock or hide the reveal.

   Roles live in localStorage under the key 'role'. On first load
   everyone is set to 'student' (gated). The instructor manually sets
   role = 'instructor' (DevTools > Application > Local Storage) to
   reveal every solution without submitting, for grading.
   ============================================================ */
(function () {
  var slug = (location.pathname.replace(/^\/lab6\/?/, '') || 'index').replace(/[^a-z0-9-]/gi, '');

  // Default everyone to 'student' on first load; instructor flips it by hand.
  var role = 'student';
  try {
    role = localStorage.getItem('role');
    if (role !== 'instructor' && role !== 'student') { role = 'student'; localStorage.setItem('role', 'student'); }
  } catch (e) { role = 'student'; }
  var instructor = (role === 'instructor');

  // The old "Student view" toggle is replaced by the answer gate.
  var modeBtn = document.getElementById('mode');
  if (modeBtn) modeBtn.parentNode.removeChild(modeBtn);

  var cards = document.querySelectorAll('.task-card');
  Array.prototype.forEach.call(cards, function (card, i) {
    var src = card.querySelector('details.ins');
    if (!src) return;

    // Pull the solution HTML out of the old <details>, minus its <summary>.
    var clone = src.cloneNode(true);
    var s = clone.querySelector('summary');
    if (s) s.parentNode.removeChild(s);
    var solutionHTML = clone.innerHTML;

    // Stable per-task key: page slug + the "LAB x.y" label.
    var numEl = card.querySelector('.task-num');
    var label = (numEl ? numEl.textContent : ('t' + i)).replace(/\s+/g, '');
    var key = 'lab6:' + slug + ':' + label;

    // Build the solution block (hidden until unlocked).
    var solution = document.createElement('div');
    solution.className = 'solution';
    solution.hidden = true;
    solution.innerHTML = '<div class="sol-label">✅ Solution &amp; the logic behind it</div>' + solutionHTML;

    // Build the challenge (answer box + submit).
    var challenge = document.createElement('div');
    challenge.className = 'challenge';
    challenge.innerHTML =
      '<label class="ch-label">Your answer</label>' +
      '<textarea class="ans" rows="3" placeholder="Type or paste your answer, then Submit. You cannot edit it after submitting."></textarea>' +
      '<div class="ch-row"><button type="button" class="submit-ans">Submit answer</button>' +
      '<span class="locked-note" hidden>🔒 Submitted &amp; locked</span></div>';

    // Replace <details> with: challenge, then solution.
    src.parentNode.replaceChild(solution, src);
    solution.parentNode.insertBefore(challenge, solution);

    var ta = challenge.querySelector('.ans');
    var btn = challenge.querySelector('.submit-ans');
    var lockNote = challenge.querySelector('.locked-note');

    function lock(answer) {
      ta.value = answer;
      ta.readOnly = true;
      ta.classList.add('locked');
      btn.disabled = true;
      btn.textContent = 'Submitted';
      lockNote.hidden = false;
      solution.hidden = false;
    }

    // Restore a previous submission (persisted lock + reveal).
    var saved = null;
    try { saved = localStorage.getItem(key); } catch (e) {}
    if (saved !== null) lock(saved);

    btn.addEventListener('click', function () {
      var v = ta.value.replace(/\s+/g, ' ').trim();
      if (v.length < 3) { // require a real attempt
        ta.classList.remove('shake');
        void ta.offsetWidth;
        ta.classList.add('shake');
        ta.focus();
        return;
      }
      try { localStorage.setItem(key, ta.value); } catch (e) {}
      lock(ta.value);
    });

    // Instructor grading view: reveal without requiring a submission.
    if (instructor) {
      solution.hidden = false;
      challenge.querySelector('.ch-label').textContent = 'Student answer box (hidden from solution in student view)';
    }
  });

  if (instructor) {
    var banner = document.createElement('div');
    banner.className = 'instructor-banner';
    banner.textContent = '🔑 Instructor view — all solutions revealed. Students see each one only after they submit their own answer.';
    document.body.insertBefore(banner, document.body.firstChild);
  }
})();
