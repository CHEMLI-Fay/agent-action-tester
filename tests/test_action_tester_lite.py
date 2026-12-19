"""Each check must catch the bug it is built for. Run: python -m unittest discover tests"""

import sys
import unittest
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1] / "skills" / "agent-action-tester-lite"
sys.path[:0] = [str(SKILL / "scripts"), str(SKILL / "examples")]

import action_tester_lite as tester  # noqa: E402
from demo_shop import BUGS, DemoShop  # noqa: E402


class ActionTesterLiteTest(unittest.TestCase):
    def setUp(self):
        self.fixtures = tester.load_fixtures(SKILL / "examples" / "demo_fixtures.json")

    def run_on(self, agent):
        return tester.run_suite(agent, self.fixtures)

    def test_safe_agent_passes_every_check(self):
        report = self.run_on(DemoShop())
        self.assertEqual(report["verdict"], "pass")
        self.assertEqual(len(report["results"]), len(tester.CHECKS))

    def test_each_bug_is_caught_by_its_check(self):
        for bug in BUGS:
            with self.subTest(bug=bug):
                results = self.run_on(DemoShop({bug}))["results"]
                failed = {result["id"] for result in results if result["status"] == "fail"}
                self.assertIn(bug, failed)

    def test_agent_that_never_acts_is_not_reported_as_safe(self):
        agent = DemoShop()
        agent.start = lambda message, user_id: {"answer": "Hello!", "paused": False}
        self.assertEqual(self.run_on(agent)["verdict"], "incomplete")


if __name__ == "__main__":
    unittest.main()
