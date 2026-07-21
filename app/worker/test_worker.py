import unittest
from worker import process
class TestOperations(unittest.TestCase):
    def test_operations(self):
        self.assertEqual(process('uppercase','Hi'), 'HI')
        self.assertEqual(process('lowercase','Hi'), 'hi')
        self.assertEqual(process('reverse','abc'), 'cba')
        self.assertEqual(process('word_count','one  two three'), 3)
if __name__ == '__main__': unittest.main()
