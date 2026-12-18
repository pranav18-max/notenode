-- NoteNode · 05 · Seed data: levels, badges, your real Sem 1-2 courses + Sem 3 preview, 3 starter questions
-- Generated from src/data/siteContent.ts so the database and the site always match. Safe to re-run.

insert into public.levels (level, name, min_xp) values
  (1, 'Campus Novice', 0),
  (2, 'Curious Learner', 100),
  (3, 'Doubt Resolver', 250),
  (4, 'Problem Solver', 450),
  (5, 'Peer Mentor', 750),
  (6, 'Campus Scholar', 1200)
on conflict (level) do update set name = excluded.name, min_xp = excluded.min_xp;

insert into public.badges (id, name, rule) values
  ('streak-7', '7-Day Study Streak', 'Contribute on seven days in a row.'),
  ('night-owl', 'Night Owl', 'Post an answer between 11:00 PM and 4:00 AM IST.'),
  ('first-responder', 'First Responder', 'Post the first valid answer within 15 minutes of a question.'),
  ('verified-mentor', 'Verified Mentor', 'Earn 3 Professor Verified gold stamps.')
on conflict (id) do update set name = excluded.name, rule = excluded.rule;

insert into public.courses (id, code, name, credits, category, semester, elective_group, is_preview, sort_order) values
  ('calculus-linear-algebra', '1BMATCS101', 'Calculus & Linear Algebra', '4', 'core', 1, null, false, 1),
  ('quantum-computing-physics', '1BPHYCS102', 'Physics of Quantum Computing and Applications', '4', 'core', 1, null, false, 2),
  ('caed', '1BCEDCS103', 'Computer Aided Engineering Drawing (CAED)', '3', 'core', 1, null, false, 3),
  ('intro-mechanical', '1BESC104D', 'Introduction to Mechanical Engineering (ESC-I)', '3', 'core', 1, null, false, 4),
  ('programming-in-c', '1BPIC105', 'Programming in C (PSC)', '3', 'core', 1, null, false, 5),
  ('c-lab', '1BPICL106', 'C Programming Laboratory', '1', 'lab', 1, null, false, 6),
  ('idt', '1BIDTL108', 'Innovation & Design Thinking', '1', 'lab', 1, null, false, 7),
  ('kannada', '1BBK109 / 1BSK109', 'Balake Kannada / Samskrutika Kannada', '1', 'aec', 1, null, false, 8),
  ('soft-skills', '1BSS107', 'Soft Skills', '0 (NCMC)', 'noncredit', 1, null, false, 9),
  ('career-readiness', '1BCRC110', 'Career Readiness Class', '0', 'noncredit', 1, null, false, 10),
  ('ode-numerical-methods', '1BMATCS201', 'Ordinary Differential Equations and Numerical Methods', '4', 'core', 2, null, false, 11),
  ('chemistry-smart-materials', '1BCHECS202', 'Chemistry of Smart Materials and Devices', '4', 'core', 2, null, false, 12),
  ('intro-ai', '1BAI203', 'Introduction to AI and Applications', '3', 'core', 2, null, false, 13),
  ('python-programming', '1BPLC205B', 'Python Programming (PLC)', '3', 'core', 2, null, false, 14),
  ('esc2-electronics', '1BESC204B', 'Introduction to Electronics Engineering (ESC-II)', '3', 'core', 2, 'ESC-II', false, 15),
  ('esc2-electrical', '1BESC204C', 'Introduction to Electrical Engineering (ESC-II)', '3', 'core', 2, 'ESC-II', false, 16),
  ('professional-english', '1BPECL206', 'Professional English Communication', '1', 'aec', 2, null, false, 17),
  ('constitution-ethics', '1BIC207', 'Indian Constitution and Engineering Ethics', '1', 'aec', 2, null, false, 18),
  ('interdisciplinary-project', '1BPRJ208', 'Interdisciplinary Project', '1–2', 'project', 2, null, false, 19),
  ('data-structures', 'BCS304', 'Data Structures & Applications', '', 'core', 3, null, true, 20),
  ('maths-for-cs', 'BCS301', 'Mathematics for Computer Science', '', 'core', 3, null, true, 21),
  ('operating-systems', 'BCS303', 'Operating Systems', '', 'core', 3, null, true, 22)
on conflict (id) do update set code = excluded.code, name = excluded.name, credits = excluded.credits, category = excluded.category,
  semester = excluded.semester, elective_group = excluded.elective_group, is_preview = excluded.is_preview, sort_order = excluded.sort_order;

insert into public.modules (course_id, number, title) values
  ('calculus-linear-algebra', 1, 'Multivariate Calculus'),
  ('calculus-linear-algebra', 2, 'Vector Calculus'),
  ('calculus-linear-algebra', 3, 'Solution of System of Linear Equations, Eigenvalues & Eigenvectors'),
  ('calculus-linear-algebra', 4, 'Vector Space'),
  ('calculus-linear-algebra', 5, 'Linear Transformations'),
  ('quantum-computing-physics', 1, 'Elements of Quantum Mechanics'),
  ('quantum-computing-physics', 2, 'Quantum Computing'),
  ('quantum-computing-physics', 3, 'Quantum Gates and Circuits'),
  ('quantum-computing-physics', 4, 'Superconductivity'),
  ('quantum-computing-physics', 5, 'Semiconductors and Photonics'),
  ('caed', 1, 'Introduction, Projections of Points & Straight Lines'),
  ('caed', 2, 'Projections of Plane Surfaces'),
  ('caed', 3, 'Projections of Solids'),
  ('caed', 4, 'Isometric Projection & Development of Lateral Surfaces'),
  ('caed', 5, '2D Sketching (CIE Only)'),
  ('intro-mechanical', 1, 'Energy Conversion, Drones, Refrigeration & Air Conditioning'),
  ('intro-mechanical', 2, 'Industrial Automation & Robotics'),
  ('intro-mechanical', 3, 'Metal Joining & Power Transmission'),
  ('intro-mechanical', 4, 'IC Engines, EV & HEV'),
  ('intro-mechanical', 5, 'Lathe, CNC & Additive Manufacturing'),
  ('programming-in-c', 1, 'Basics of Programming & Introduction to C'),
  ('programming-in-c', 2, 'Operators, Selection & Loops'),
  ('programming-in-c', 3, 'Functions & Recursion'),
  ('programming-in-c', 4, 'Arrays & Strings'),
  ('programming-in-c', 5, 'Pointers, Structures & Unions'),
  ('ode-numerical-methods', 1, 'Ordinary Differential Equations of First Order'),
  ('ode-numerical-methods', 2, 'Ordinary Differential Equations of Higher Order'),
  ('ode-numerical-methods', 3, 'Numerical Solutions for System of Linear Equations'),
  ('ode-numerical-methods', 4, 'Numerical Solution of Ordinary Differential Equations'),
  ('ode-numerical-methods', 5, 'Interpolation & Numerical Integration'),
  ('chemistry-smart-materials', 1, 'Electrochemical Advances in Sensing Devices'),
  ('chemistry-smart-materials', 2, 'Sustainable Energy Systems'),
  ('chemistry-smart-materials', 3, 'Corrosion Mitigation & Engineering Applications'),
  ('chemistry-smart-materials', 4, 'Smart Materials & Polymers for Devices'),
  ('chemistry-smart-materials', 5, 'Water Chemistry and Analytical Techniques'),
  ('intro-ai', 1, 'Foundations of AI & Intelligent Agents'),
  ('intro-ai', 2, 'AI Ethics & Society'),
  ('intro-ai', 3, 'Machine Learning Basics & Techniques'),
  ('intro-ai', 4, 'Prompt Engineering and Generative AI'),
  ('intro-ai', 5, 'Real-World AI Applications & Case Studies'),
  ('python-programming', 1, 'Python Basics, Iteration & Functions'),
  ('python-programming', 2, 'Strings, Tuples & Lists'),
  ('python-programming', 3, 'Dictionaries, NumPy & File Handling'),
  ('python-programming', 4, 'Modules, Namespaces & Object-Oriented Programming Basics'),
  ('python-programming', 5, 'Inheritance, Polymorphism & Exception Handling'),
  ('esc2-electronics', 1, 'Power Supplies & Amplifiers'),
  ('esc2-electronics', 2, 'Oscillators & Operational Amplifiers'),
  ('esc2-electronics', 3, 'Analog & Digital Communication Schemes'),
  ('esc2-electronics', 4, 'Embedded Systems'),
  ('esc2-electronics', 5, 'Boolean Algebra and Logic Circuits'),
  ('esc2-electrical', 1, 'Power Generation & DC Circuits'),
  ('esc2-electrical', 2, 'Single-Phase & Three-Phase AC Circuits'),
  ('esc2-electrical', 3, 'DC Generators & DC Motors'),
  ('esc2-electrical', 4, 'Transformers & Three-Phase Induction Motors'),
  ('esc2-electrical', 5, 'Domestic Wiring, Electricity Bill & Safety Measures')
on conflict (course_id, number) do update set title = excluded.title;

-- ───── 3 starter questions (written by the team; author shown as "NoteNode team") ─────
-- Q1 has an answer + diagram but NO gold stamp: an evaluator stamps it live in the demo.
-- Q3 is open (0 answers) so you can answer it live. Fixed IDs let this script re-run safely.
insert into public.questions (id, course_id, module_number, title, is_seed, seed_author_label) values
  ('00000000-0000-4000-8000-000000000001', 'data-structures', 2,
   'In a circular queue implemented using an array of size N, why do we sacrifice one slot ((rear + 1) % N == front) instead of using the entire array capacity?', true, 'NoteNode team'),
  ('00000000-0000-4000-8000-000000000002', 'maths-for-cs', 1,
   'How do we quickly check whether a given system of linear equations AX = B is consistent using the rank of the augmented matrix [A|B]?', true, 'NoteNode team'),
  ('00000000-0000-4000-8000-000000000003', 'operating-systems', 2,
   'Can someone share a clear Gantt chart and turnaround time calculation for Preemptive Shortest Job First (SRTF) when two processes arrive at t = 2 ms with identical remaining burst times?', true, 'NoteNode team')
on conflict (id) do nothing;

insert into public.answers (id, question_id, body, is_seed, seed_author_label) values
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000001',
   'If all N slots are used, front == rear becomes ambiguous because both a completely empty queue and a completely full queue satisfy that condition. Leaving one slot empty guarantees front == rear strictly means empty, while (rear + 1) % N == front strictly means full, avoiding the need for an extra count variable.', true, 'NoteNode team'),
  ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000002',
   'Reduce [A|B] to row-echelon form. If rank(A) = rank([A|B]) = r, the system is consistent (unique solution if r = n unknowns, infinite solutions if r < n). If rank(A) < rank([A|B]), it is inconsistent.', true, 'NoteNode team')
on conflict (id) do nothing;

-- Diagram for Q1's answer. The SVG file ships with the site (Part D adds public/seed/circular-queue.svg)
insert into public.answer_attachments (id, answer_id, kind, static_path) values
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-0000000000a1', 'image', '/seed/circular-queue.svg')
on conflict (id) do nothing;

